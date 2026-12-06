"""Local synthetic identity smoke. Never print credentials, tokens or raw responses."""
import base64
import hashlib
import json
import secrets
import subprocess
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlparse, parse_qs
from urllib.request import Request, build_opener, HTTPRedirectHandler
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASE = "http://127.0.0.1:8180"
COMPOSE = ["docker", "compose", "--env-file", str(ROOT / ".env.identity"),
           "-f", str(ROOT / "infrastructure/identity/keycloak/compose.yaml")]
REALMS = (
    ("rpd-customers", "rpd-web", "rpd-api", "RPD_CUSTOMER_CLIENT_SECRET", "customer"),
    ("rpd-platform", "rpd-platform-web", "rpd-platform-api", "RPD_WORKFORCE_CLIENT_SECRET", "platform"),
)

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

opener = build_opener(NoRedirect())

def require(condition, label):
    if not condition:
        raise RuntimeError(label)

def request(path, form=None, bearer=None):
    headers = {}
    if bearer:
        headers["Authorization"] = "Bearer " + bearer
    if form is not None:
        headers["Content-Type"] = "application/x-www-form-urlencoded"
    req = Request(BASE + path, data=None if form is None else urlencode(form).encode(), headers=headers)
    try:
        with opener.open(req, timeout=10) as response:
            return response.status, response.headers, response.read()
    except HTTPError as exc:
        return exc.code, exc.headers, exc.read()

def get_json(path, bearer=None, form=None):
    code, _, body = request(path, form, bearer)
    require(code == 200, "identity JSON endpoint failed")
    return json.loads(body)

def config_check():
    result = subprocess.run(COMPOSE + ["config", "--format", "json"], capture_output=True, check=True)
    cfg = json.loads(result.stdout)
    svc = cfg["services"]
    require(set(svc) == {"identity-db", "keycloak"}, "unexpected identity services")
    require(not svc["identity-db"].get("ports"), "identity DB port published")
    ports = svc["keycloak"]["ports"]
    require(len(ports) == 1 and ports[0].get("host_ip") == "127.0.0.1"
            and str(ports[0]["published"]) == "8180" and int(ports[0]["target"]) == 8080,
            "identity port policy failed")
    require(all(s.get("network_mode") != "host" for s in svc.values()), "host network prohibited")
    require(cfg["networks"]["identity-data"]["internal"] is True, "database network not private")
    require(set(svc["identity-db"]["networks"]) == {"identity-data"}, "database attached to edge")
    require(all("@sha256:" in s["image"] for s in svc.values()), "image not digest-pinned")
    print("PASS isolated Compose configuration", flush=True)

def db_check():
    sql = ("SELECT current_user='rpd_identity' AND NOT rolsuper AND NOT rolcreatedb "
           "AND NOT rolcreaterole AND NOT rolreplication AND NOT rolbypassrls "
           "FROM pg_roles WHERE rolname=current_user")
    result = subprocess.run(COMPOSE + ["exec", "-T", "identity-db", "sh", "-ec",
        'PGPASSWORD="$RPD_IDENTITY_DB_PASSWORD" psql -h 127.0.0.1 -U rpd_identity -d rpd_identity -tAc "$1"',
        "sh", sql], capture_output=True, check=True)
    require(result.stdout.strip() == b"t", "identity database role is overprivileged")
    print("PASS identity database role", flush=True)

def smoke():
    env = dict(line.strip().split("=", 1) for line in (ROOT / ".env.identity").read_text().splitlines() if line.strip())
    deadline = time.monotonic() + 240
    while True:
        try:
            d = get_json("/realms/rpd-customers/.well-known/openid-configuration")
            if d.get("issuer") == BASE + "/realms/rpd-customers":
                break
        except (URLError, RuntimeError, ValueError, TimeoutError):
            pass
        require(time.monotonic() < deadline, "Keycloak readiness timeout")
        time.sleep(3)
    db_check()
    # Only the disposable local master-realm operator uses admin-cli to inspect
    # imported settings. RPD customer/workforce clients disable password grants.
    admin = get_json("/realms/master/protocol/openid-connect/token", form={
        "grant_type": "password", "client_id": "admin-cli",
        "username": "local-identity-admin", "password": env["RPD_IDENTITY_ADMIN_PASSWORD"],
    })["access_token"]
    challenge = base64.urlsafe_b64encode(hashlib.sha256(secrets.token_urlsafe(48).encode()).digest()).decode().rstrip("=")
    for realm, client, audience, secret_name, callback in REALMS:
        prefix = "/realms/" + realm
        d = get_json(prefix + "/.well-known/openid-configuration")
        require(d["issuer"] == BASE + prefix, "issuer mismatch")
        require(d["token_endpoint"] == BASE + prefix + "/protocol/openid-connect/token", "token endpoint mismatch")
        require("S256" in d.get("code_challenge_methods_supported", []), "PKCE not advertised")
        keys = get_json(prefix + "/protocol/openid-connect/certs")["keys"]
        require(any(k.get("kty") == "RSA" and k.get("use") == "sig" for k in keys), "no signing key")
        rep = get_json("/admin/realms/" + realm, bearer=admin)
        require(rep["registrationAllowed"] is False and rep["bruteForceProtected"] is True
                and rep["accessTokenLifespan"] == 300 and rep["revokeRefreshToken"] is True,
                "realm settings mismatch")
        clients = get_json("/admin/realms/" + realm + "/clients?" + urlencode({"clientId": client}), bearer=admin)
        require(len(clients) == 1 and clients[0]["clientId"] == client, "missing confidential client")
        c = clients[0]
        redirect = "http://127.0.0.1:3000/auth/callback/" + callback
        require(c["publicClient"] is False and c["standardFlowEnabled"] is True
                and c["directAccessGrantsEnabled"] is False and c["implicitFlowEnabled"] is False
                and c["serviceAccountsEnabled"] is False and c["redirectUris"] == [redirect]
                and c["attributes"]["pkce.code.challenge.method"] == "S256", "client policy mismatch")
        detail = get_json("/admin/realms/" + realm + "/clients/" + c["id"], bearer=admin)
        require(any(m["protocolMapper"] == "oidc-audience-mapper"
                    and m["config"].get("included.custom.audience") == audience
                    and m["config"].get("access.token.claim") == "true"
                    and m["config"].get("id.token.claim") == "false"
                    for m in detail.get("protocolMappers", [])), "audience mapper mismatch")
        actual = get_json("/admin/realms/" + realm + "/clients/" + c["id"] + "/client-secret", bearer=admin)
        require(secrets.compare_digest(actual["value"], env[secret_name]), "client secret import mismatch")
        if realm == "rpd-platform":
            actions = get_json("/admin/realms/" + realm + "/authentication/required-actions", bearer=admin)
            require(any(a["alias"] == "CONFIGURE_TOTP" and a["enabled"] and a["defaultAction"] for a in actions),
                    "workforce OTP enrollment not required")
        token_path = prefix + "/protocol/openid-connect/token"
        code, _, _ = request(token_path, {"grant_type":"password", "client_id":client,
                    "client_secret":env[secret_name], "username":"nonexistent-synthetic", "password":"not-a-real-password"})
        require(code in (400, 401), "password grant unexpectedly accepted")
        auth_path = prefix + "/protocol/openid-connect/auth?"
        params = {"client_id":client, "redirect_uri":redirect, "response_type":"code", "scope":"openid",
                  "state":secrets.token_urlsafe(24), "nonce":secrets.token_urlsafe(24),
                  "code_challenge":challenge, "code_challenge_method":"S256"}
        code, _, _ = request(auth_path + urlencode(dict(params, redirect_uri="https://invalid.example/")))
        require(code == 400, "unregistered redirect accepted")
        missing = {k:v for k,v in params.items() if not k.startswith("code_challenge")}
        code, headers, _ = request(auth_path + urlencode(missing))
        require(code == 400 or (code in (302, 303) and "error" in parse_qs(urlparse(headers.get("Location","")).query)),
                "missing PKCE was not rejected")
        code, headers, _ = request(auth_path + urlencode(params))
        require(code == 200 or (code in (302,303) and "error" not in parse_qs(urlparse(headers.get("Location","")).query)),
                "valid authorization request rejected")
        other = REALMS[1 if realm == "rpd-customers" else 0][1]
        code, _, _ = request(auth_path + urlencode(dict(params, client_id=other)))
        require(code == 400, "cross-realm client accepted")
        print("PASS " + realm + " discovery, client settings, grants, PKCE and realm isolation", flush=True)

if __name__ == "__main__":
    import sys
    try:
        config_check()
        if "--config-only" not in sys.argv:
            smoke()
    except Exception as exc:
        # Never print HTTP response bodies, token values, environment or subprocess output.
        print("FAIL identity smoke: " + (str(exc) if type(exc) is RuntimeError else type(exc).__name__), file=sys.stderr)
        sys.exit(1)
