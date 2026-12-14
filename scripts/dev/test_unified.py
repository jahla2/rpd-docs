import copy
import json
import subprocess
import unittest
from unittest.mock import patch
from unified import NETWORKS, PORTS, REQUIRED_HEALTHCHECKS, check, validate

def fixture():
    services = {name: {"networks": dict.fromkeys(networks), "environment": {}}
                for name, networks in NETWORKS.items()}
    for name in REQUIRED_HEALTHCHECKS:
        services[name]["healthcheck"] = {"test": ["CMD", "probe"]}
    services["keycloak"]["healthcheck"]["test"] = ["CMD", "probe /realms/rpd-customers/.well-known/openid-configuration $line"]
    for name, ports in PORTS.items():
        services[name]["ports"] = [{"published": str(pub), "target": target,
                                    "host_ip": "127.0.0.1", "protocol": "tcp"}
                                   for pub, target in ports]
    services["api"]["environment"] = {"AUTH_MODE": "api-key", "APP_ENV": "development"}
    for name in ("web", "customer-preview"):
        services[name]["environment"] = {"RPD_UNIFIED_DEV": "synthetic", "RPD_CONNECTED_PREVIEW": "synthetic"}
    for name, db in (("identity-db", "postgres"), ("preview-db", "rpd_rls_sandbox"), ("postgres", "rpd")):
        services[name]["environment"]["POSTGRES_DB"] = db
    return {"name": "rpd-unified-dev", "services": services,
            "networks": {"identity-data": {"internal": True}, "preview-data": {"internal": True}},
            "volumes": {"rpd-postgres": {"name": "rpd-unified-dev_rpd-postgres"}}}

class UnifiedPolicyTests(unittest.TestCase):
    def test_known_config(self):
        validate(fixture())

    def test_required_healthchecks_cannot_be_missing_or_disabled(self):
        for name in REQUIRED_HEALTHCHECKS:
            for healthcheck in (None, {"disable": True, "test": ["CMD", "probe"]},
                                {"test": ["NONE"]}, {"test": ["CMD", ""]},
                                {"test": "probe"}, {"test": ["UNKNOWN", "probe"]}):
                with self.subTest(service=name, healthcheck=healthcheck):
                    config = fixture()
                    if healthcheck is None:
                        config["services"][name].pop("healthcheck")
                    else:
                        config["services"][name]["healthcheck"] = healthcheck
                    with self.assertRaisesRegex(ValueError, "required healthcheck missing or disabled"):
                        validate(config)

    @patch("unified.run")
    def test_check_rejects_interpolation_warning_even_with_successful_exit(self, run):
        run.return_value = subprocess.CompletedProcess([], 0, json.dumps(fixture()),
            'The "line" variable is not set. Defaulting to a blank string.')
        with self.assertRaisesRegex(ValueError, "unresolved Compose interpolation"):
            check()

    @patch("unified.run")
    def test_check_accepts_valid_resolved_configuration(self, run):
        run.return_value = subprocess.CompletedProcess([], 0, json.dumps(fixture()), "")
        check()
        run.assert_called_once_with(["config", "--format", "json"], capture_output=True, text=True)

    def test_reject_unsafe_mutations(self):
        mutations = [
            lambda c: c.update(name="other-project"),
            lambda c: c["services"]["keycloak"]["healthcheck"].update(test=["CMD", "probe /realms/rpd-customers/.well-known/openid-configuration"]),
            lambda c: c["services"]["web"].pop("healthcheck"),
            lambda c: c["services"]["web"]["ports"][0].update(host_ip="0.0.0.0"),
            lambda c: c["services"]["web"]["networks"].update(default=None),
            lambda c: c["services"]["api"]["environment"].update(AUTH_MODE="disabled"),
            lambda c: c["services"]["customer-preview"].update(network_mode="host"),
            lambda c: c["networks"]["identity-data"].update(internal=False),
            lambda c: c["volumes"]["rpd-postgres"].update(external=True),
            lambda c: c["volumes"]["rpd-postgres"].update(name="shared"),
            lambda c: c["services"]["preview-db"]["environment"].update(POSTGRES_DB="rpd"),
            lambda c: c["services"]["web"]["environment"].update(RPD_UNIFIED_DEV="live"),
        ]
        for i, mutation in enumerate(mutations):
            with self.subTest(i=i):
                config = copy.deepcopy(fixture())
                mutation(config)
                with self.assertRaises(ValueError):
                    validate(config)
