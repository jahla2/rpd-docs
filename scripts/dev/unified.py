"""Manage only the explicit local synthetic unified Compose project."""
import argparse
import json
import os
from pathlib import Path
import secrets
import re
import subprocess
import uuid

ROOT = Path(__file__).resolve().parents[2]
ENV = ROOT / ".env.unified"
KEYS = (
    "RPD_DEV_DB_PASSWORD", "RPD_DEV_API_PEPPER",
    "RPD_IDENTITY_DB_BOOTSTRAP_PASSWORD", "RPD_IDENTITY_DB_PASSWORD",
    "RPD_IDENTITY_ADMIN_PASSWORD", "RPD_CUSTOMER_CLIENT_SECRET",
    "RPD_WORKFORCE_CLIENT_SECRET", "RPD_PREVIEW_OWNER_PASSWORD",
    "RPD_RLS_RUNTIME_PASSWORD", "RPD_RLS_LOOKUP_PASSWORD",
)
COMPOSE = ["docker", "compose", "--project-name", "rpd-unified-dev",
           "--env-file", str(ENV), "-f", str(ROOT / "compose.unified.yaml")]
PORTS = {
    "postgres": {(5432, 5432)}, "api": {(8080, 8080)},
    "keycloak": {(8180, 8080)}, "preview-db": {(55432, 5432)},
    "customer-preview": {(8182, 8182)}, "web": {(3000, 3000)},
}
NETWORKS = {
    "postgres": {"default"}, "migrate": {"default"}, "nats": {"default"},
    "api": {"default"}, "orchestrator": {"default"}, "recon-worker": {"default"},
    "ai-engine": {"default"}, "identity-db": {"identity-data"},
    "keycloak": {"identity-edge", "identity-data"}, "preview-db": {"preview-data"},
    "preview-migrate": {"preview-data"},
    "customer-preview": {"preview-data", "preview-edge", "identity-edge"},
    "web": {"preview-edge", "identity-edge"},
}

REQUIRED_HEALTHCHECKS = (
    "postgres", "nats", "ai-engine", "api", "identity-db", "keycloak",
    "preview-db", "customer-preview", "web",
)

def run(args, **kwargs):
    # Never let inherited secrets or COMPOSE project/file overrides change the destination.
    env = {k: v for k, v in os.environ.items()
           if k not in KEYS and not k.startswith("COMPOSE_")}
    return subprocess.run(COMPOSE + args, cwd=ROOT, env=env, check=True, **kwargs)

def initialize():
    try:
        fd = os.open(ENV, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    except FileExistsError:
        return
    with os.fdopen(fd, "w", encoding="ascii") as f:
        for key in KEYS:
            f.write(key + "=" + secrets.token_hex(32) + "\n")

def validate_env():
    values = {}
    for line in ENV.read_text(encoding="ascii").splitlines():
        key, sep, value = line.partition("=")
        if not sep or key in values or key not in KEYS or not re.fullmatch(r"[a-f0-9]{64}", value):
            raise ValueError("invalid unified credential file")
        values[key] = value
    if set(values) != set(KEYS) or len(set(values.values())) != len(KEYS):
        raise ValueError("missing or reused unified credentials")

def validate(config):
    services = config["services"]
    if config.get("name") != "rpd-unified-dev" or set(services) != set(NETWORKS):
        raise ValueError("unexpected project or service inventory")
    seen = {}
    for name, service in services.items():
        if service.get("network_mode") or service.get("privileged"):
            raise ValueError("unsafe service isolation")
        if set(service.get("networks", {})) != NETWORKS[name]:
            raise ValueError("unexpected service network")
        for port in service.get("ports", []):
            pair = (int(port["published"]), int(port["target"]))
            if port.get("host_ip") != "127.0.0.1" or port.get("protocol", "tcp") != "tcp" or pair in seen.get(name, set()):
                raise ValueError("unsafe published port")
            seen.setdefault(name, set()).add(pair)
    for name in REQUIRED_HEALTHCHECKS:
        healthcheck = services[name].get("healthcheck", {})
        command = healthcheck.get("test", [])
        if (healthcheck.get("disable") or not isinstance(command, list)
                or len(command) < 2 or command[0] not in ("CMD", "CMD-SHELL")
                or not isinstance(command[1], str) or not command[1].strip()):
            raise ValueError("required healthcheck missing or disabled: " + name)
    identity_check = " ".join(services["keycloak"]["healthcheck"]["test"])
    if "/realms/rpd-customers/.well-known/openid-configuration" not in identity_check or not re.search(r"\$+line\b", identity_check):
        raise ValueError("identity readiness must check discovery and HTTP status")
    if seen != PORTS:
        raise ValueError("unexpected port inventory")
    for name, volume in config.get("volumes", {}).items():
        if volume.get("external") or volume.get("name") != "rpd-unified-dev_" + name:
            raise ValueError("external or shared volume")
    if not all(config["networks"][n].get("internal") for n in ("identity-data", "preview-data")):
        raise ValueError("private database network required")
    if services["api"]["environment"]["AUTH_MODE"] != "api-key" or services["api"]["environment"]["APP_ENV"] != "development":
        raise ValueError("legacy API requires development machine authentication")
    for name in ("web", "customer-preview"):
        env = services[name]["environment"]
        if env["RPD_UNIFIED_DEV"] != "synthetic" or env["RPD_CONNECTED_PREVIEW"] != "synthetic":
            raise ValueError("explicit synthetic mode required")
    if services["identity-db"]["environment"]["POSTGRES_DB"] != "postgres" or services["preview-db"]["environment"]["POSTGRES_DB"] != "rpd_rls_sandbox" or services["postgres"]["environment"]["POSTGRES_DB"] != "rpd":
        raise ValueError("unexpected database name")

def check():
    result = run(["config", "--format", "json"], capture_output=True, text=True)
    # Compose writes unset interpolation warnings to stderr while exiting 0.
    # Reject warnings rather than let an unresolved shell expression reach a container.
    if "variable is not set" in result.stderr:
        raise ValueError("unresolved Compose interpolation")
    validate(json.loads(result.stdout))
    print("Unified local Compose security policy passed")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=("up", "check", "status", "seed", "down"))
    parser.add_argument("subject", nargs="?")
    args = parser.parse_args()
    if args.action in ("up", "check"):
        initialize()
    if not ENV.is_file():
        raise ValueError("unified environment missing")
    validate_env()
    if args.action == "up":
        check()
        run(["up", "-d", "--build", "--wait", "--wait-timeout", "600"])
    elif args.action == "check":
        check()
    elif args.action == "status":
        run(["ps", "-a"])
    elif args.action == "down":
        run(["down"])
    else:
        if args.subject is None or str(uuid.UUID(args.subject)) != args.subject:
            raise ValueError("canonical synthetic Keycloak UUID required")
        sql = (ROOT / "database/security/rls/customer_preview_seed.sql").read_text()
        run(["exec", "-T", "preview-db", "psql", "-X", "-qAt", "-U", "preview_owner",
             "-d", "rpd_rls_sandbox", "-v", "ON_ERROR_STOP=1", "-v", "subject="+args.subject],
            input=sql, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        print("Synthetic company A viewer membership seeded")

if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError):
        raise SystemExit("Unified local operation failed; inspect container status without sharing credentials.")
