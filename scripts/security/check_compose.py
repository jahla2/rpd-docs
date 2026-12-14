"""Validate development Compose exposure without printing environment values."""
import json
import sys

EXPECTED = {
    "postgres": {5432},
    "nats": {4222, 8222},
    "ai-engine": {8000},
    "api": {8080},
}


def validate(config):
    services = config["services"]
    seen = {}
    for name, service in services.items():
        if service.get("network_mode") == "host":
            raise ValueError(f"{name}: host networking is not permitted")
        for port in service.get("ports", []):
            target = int(port["target"])
            if (
                port.get("host_ip") != "127.0.0.1"
                or str(port.get("published")) != str(target)
                or port.get("protocol", "tcp") != "tcp"
                or target in seen.get(name, set())
            ):
                raise ValueError(f"{name}: unsafe or duplicate published port")
            seen.setdefault(name, set()).add(target)
    if seen != EXPECTED:
        raise ValueError("unexpected development service port inventory")
    api = services["api"]["environment"]
    if api.get("APP_ENV") != "development" or api.get("RPD_LOCAL_COMPOSE") != "true":
        raise ValueError("default Compose API must be explicitly development-only")


if __name__ == "__main__":
    try:
        validate(json.load(sys.stdin))
    except (ValueError, KeyError, TypeError):
        # Do not dump Compose configuration or environment values to CI logs.
        print("Development Compose security validation failed", file=sys.stderr)
        sys.exit(1)
    print("Development Compose port and environment policy passed")
