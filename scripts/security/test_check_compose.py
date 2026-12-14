import copy
import unittest

from check_compose import EXPECTED, validate


class ComposePolicyTests(unittest.TestCase):
    def setUp(self):
        self.config = {"services": {
            name: {"ports": [
                {"target": p, "published": str(p), "host_ip": "127.0.0.1", "protocol": "tcp"}
                for p in sorted(ports)
            ]} for name, ports in EXPECTED.items()
        }}
        self.config["services"]["api"]["environment"] = {
            "APP_ENV": "development", "RPD_LOCAL_COMPOSE": "true"
        }

    def test_expected(self):
        validate(self.config)

    def test_unsafe_changes(self):
        for name, update in (
            ("wildcard", lambda c: c["services"]["api"]["ports"][0].update(host_ip="0.0.0.0")),
            ("implicit host", lambda c: c["services"]["api"]["ports"][0].pop("host_ip")),
            ("host network", lambda c: c["services"]["api"].update(network_mode="host")),
            ("extra port", lambda c: c["services"]["api"]["ports"].append(
                {"target": 9999, "published": "9999", "host_ip": "127.0.0.1"})),
            ("production flag", lambda c: c["services"]["api"]["environment"].update(APP_ENV="production")),
            ("duplicate", lambda c: c["services"]["api"]["ports"].append(c["services"]["api"]["ports"][0])),
        ):
            with self.subTest(name=name):
                cfg = copy.deepcopy(self.config)
                update(cfg)
                with self.assertRaises(ValueError):
                    validate(cfg)


if __name__ == "__main__":
    unittest.main()
