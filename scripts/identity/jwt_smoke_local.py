"""Disposable customer authorization-code/PKCE integration against local Keycloak.
No tokens, credentials, raw responses or identity claims are emitted.
"""
import base64
import hashlib
import http.cookiejar
import json
from html.parser import HTMLParser
from pathlib import Path
import secrets
import subprocess
import sys
from urllib.error import HTTPError
from urllib.parse import urlencode, urljoin, urlsplit, parse_qs
from urllib.request import Request, build_opener, HTTPCookieProcessor

from smoke_local import BASE, ROOT, NoRedirect, get_json, require

REALM = "/realms/rpd-customers"
CALLBACK = "http://127.0.0.1:3000/auth/callback/customer"


class LoginForm(HTMLParser):
    def __init__(self):
        super().__init__()
        self.action = None
        self.hidden = {}
        self.in_login = False

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "form" and values.get("id") == "kc-form-login":
            self.action = values.get("action")
            self.in_login = True
        elif self.in_login and tag == "input" and values.get("type") == "hidden" and values.get("name"):
            self.hidden[values["name"]] = values.get("value", "")

    def handle_endtag(self, tag):
        if tag == "form":
            self.in_login = False


def local_url(value):
    u = urlsplit(value)
    require(u.scheme == "http" and u.netloc == "127.0.0.1:8180"
            and u.path.startswith(REALM + "/"), "unexpected login URL")
    return value


def browser_request(opener, url, form=None):
    url = local_url(url)
    req = Request(url, data=None if form is None else urlencode(form).encode(),
                  headers={} if form is None else {"Content-Type": "application/x-www-form-urlencoded"})
    try:
        with opener.open(req, timeout=15) as res:
            return res.status, res.headers, res.read()
    except HTTPError as exc:
        return exc.code, exc.headers, exc.read()


def admin_call(method, path, token, payload=None):
    req = Request(BASE + path, method=method,
                  data=None if payload is None else json.dumps(payload).encode(),
                  headers={"Authorization": "Bearer " + token, "Content-Type": "application/json"})
    # Never follow redirects with privileged credentials.
    try:
        with build_opener(NoRedirect()).open(req, timeout=15) as res:
            return res.status, res.headers
    except HTTPError as exc:
        return exc.code, exc.headers


def verify(binary, profile, raw, expected):
    # Pass token over stdin; never CLI args or logs. Only exact exit code is evidence.
    res = subprocess.run([str(binary), profile], input=raw.encode(),
                         capture_output=True, timeout=25)
    require(res.returncode == expected, "Go verifier unexpected result for " + profile)


def main():
    require(len(sys.argv) == 2, "expected path to Go identity-check executable")
    binary = Path(sys.argv[1]).resolve()
    env = dict(line.strip().split("=", 1) for line in (ROOT / ".env.identity").read_text().splitlines() if line.strip())
    admin = get_json("/realms/master/protocol/openid-connect/token", form={
        "grant_type": "password", "client_id": "admin-cli",
        "username": "local-identity-admin", "password": env["RPD_IDENTITY_ADMIN_PASSWORD"],
    })["access_token"]
    username = "synthetic-iam-" + secrets.token_hex(8)
    password = secrets.token_urlsafe(32)
    user_path = None
    admin_users = "/admin/realms/rpd-customers/users"
    try:
        code, headers = admin_call("POST", admin_users, admin, {
            "username": username, "email": username + "@example.invalid",
            "firstName": "Synthetic", "lastName": "Identity",
            "enabled": True, "emailVerified": True,
            "credentials": [{"type": "password", "value": password, "temporary": False}],
        })
        require(code == 201, "synthetic user provisioning failed")
        location = urlsplit(headers.get("Location", ""))
        require(location.path.startswith(admin_users + "/"), "unexpected user location")
        user_path = location.path
        verifier = secrets.token_urlsafe(48)
        challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip("=")
        state, nonce = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
        params = {"client_id": "rpd-web", "redirect_uri": CALLBACK, "response_type": "code",
                  "scope": "openid", "state": state, "nonce": nonce,
                  "code_challenge": challenge, "code_challenge_method": "S256"}
        # Chromium treats numeric loopback as a trustworthy origin for Secure
        # cookies; urllib normally does not. This cookie jar is used ONLY by
        # browser_request(), which refuses all non-loopback URLs and redirects.
        policy = http.cookiejar.DefaultCookiePolicy(secure_protocols=("https", "wss", "http"))
        opener = build_opener(NoRedirect(), HTTPCookieProcessor(http.cookiejar.CookieJar(policy=policy)))
        url = BASE + REALM + "/protocol/openid-connect/auth?" + urlencode(params)
        code, headers, body = browser_request(opener, url)
        for _ in range(4):
            if code not in (302, 303):
                break
            url = urljoin(url, headers.get("Location", ""))
            code, headers, body = browser_request(opener, url)
        require(code == 200, "customer login page failed")
        parser = LoginForm()
        parser.feed(body.decode("utf-8"))
        require(parser.action is not None, "customer login form missing")
        url = urljoin(url, parser.action)
        code, headers, body = browser_request(opener, url, dict(parser.hidden, username=username, password=password))
        if code not in (302, 303):
            # Categorize only known markers, never log raw HTML, cookies or IDs.
            page = body.decode("utf-8", errors="replace").lower()
            markers = [name for name, marker in (
                ("login form", "kc-form-login"),
                ("invalid credentials", "invalid username or password"),
                ("expired session", "login timeout"),
                ("missing cookie", "cookie_not_found"),
                ("required action", "required-action"),
                ("profile form", "kc-update-profile-form"),
                ("error page", "kc-error-message"),
            ) if marker in page]
            raise RuntimeError("synthetic login did not redirect; HTTP " + str(code)
                               + "; markers=" + ",".join(markers))
        redirect = urlsplit(headers.get("Location", ""))
        require(redirect.scheme == "http" and redirect.netloc == "127.0.0.1:3000"
                and redirect.path == "/auth/callback/customer", "unexpected callback destination")
        values = parse_qs(redirect.query)
        require(values.get("state") == [state] and len(values.get("code", [])) == 1
                and "error" not in values, "callback state/code rejected")
        result = get_json(REALM + "/protocol/openid-connect/token", form={
            "grant_type": "authorization_code", "client_id": "rpd-web",
            "client_secret": env["RPD_CUSTOMER_CLIENT_SECRET"], "redirect_uri": CALLBACK,
            "code_verifier": verifier, "code": values["code"][0],
        })
        access = result["access_token"]
        verify(binary, "customer", access, 0)
        verify(binary, "customer", result["id_token"], 1)
        verify(binary, "customer", result["refresh_token"], 1)
        verify(binary, "platform", access, 1)
        # Change one byte in the signature, retaining the compact format.
        header, payload, signature = access.split(".")
        tampered = header + "." + payload + "." + ("A" if signature[0] != "A" else "B") + signature[1:]
        verify(binary, "customer", tampered, 1)
        print("PASS real Keycloak customer authorization-code/PKCE token and Go negative verification", flush=True)
    finally:
        if user_path is not None:
            code, _ = admin_call("DELETE", user_path, admin)
            require(code == 204, "synthetic user cleanup failed")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print("FAIL JWT integration: " + (str(exc) if type(exc) is RuntimeError else type(exc).__name__), file=sys.stderr)
        sys.exit(1)
