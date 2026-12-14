"""Explicit disposable synthetic database setup and operator-managed fixture membership."""
import argparse
import os
from pathlib import Path
import secrets
import subprocess
import uuid

ROOT = Path(__file__).resolve().parents[2]
ENV = ROOT / ".env.connected-preview"
COMPOSE = ["docker", "compose", "--env-file", str(ENV), "-f",
           str(ROOT / "infrastructure/identity/connected-preview/compose.yaml")]
def run(args, **kwargs):
    return subprocess.run(args, cwd=ROOT, check=True, **kwargs)
def sql(query, *args):
    # Database name, cluster and Docker project are fixed; no external DSN.
    return run(COMPOSE + ["exec", "-T", "postgres", "psql", "-X", "-qAt",
        "-U", "preview_owner", "-d", "rpd_rls_sandbox", "-v", "ON_ERROR_STOP=1",
        *args], input=query, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE).stdout.strip()
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--subject", help="UUID of explicitly created synthetic customer in local Keycloak")
    args = parser.parse_args()
    if args.subject is not None:
        subject = str(uuid.UUID(args.subject))
        if subject != args.subject or not ENV.exists():
            raise ValueError("initialize disposable database first and provide canonical user UUID")
        if sql("SELECT to_regprocedure('rpd_security.customer_can_view(text,text)') IS NOT NULL;") != "t":
            raise ValueError("preview database not initialized")
        sql((ROOT / "database/security/rls/customer_preview_seed.sql").read_text(), "-v", "subject="+subject)
        print("Synthetic company A viewer membership seeded. Company B remains inaccessible.")
        return
    fresh = not ENV.exists()
    if fresh:
        owner, runtime, lookup = (secrets.token_hex(32) for _ in range(3))
        fd = os.open(ENV, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "w", encoding="ascii") as f:
            f.write("RPD_PREVIEW_OWNER_PASSWORD="+owner+"\nRPD_RLS_RUNTIME_PASSWORD="+runtime+"\nRPD_RLS_LOOKUP_PASSWORD="+lookup+"\n")
            f.write("RPD_RLS_TEST_DATABASE_URL=postgres://rpd_rls_runtime:"+runtime+"@127.0.0.1:55432/rpd_rls_sandbox?sslmode=disable\n")
    run(COMPOSE + ["up", "-d", "--wait"])
    if sql("SELECT to_regprocedure('rpd_security.customer_can_view(text,text)') IS NOT NULL;") == "t":
        print("Existing connected preview database ready.")
        return
    if not fresh or sql("SELECT count(*) FROM pg_tables WHERE schemaname='public';") != "0":
        raise ValueError("existing or incomplete preview; inspect disposable project before retrying")
    for p in sorted((ROOT / "database/migrations").glob("*.sql")):
        sql(p.read_text())
    for name in ("activate_sandbox.sql", "runtime_read_sandbox.sql", "customer_preview.sql"):
        sql((ROOT / "database/security/rls" / name).read_text())
    print("Connected preview database ready on loopback port 55432.")
if __name__ == "__main__":
    try:
        main()
    except (subprocess.CalledProcessError, ValueError, OSError):
        raise SystemExit("Connected preview setup failed; inspect local disposable stack without sharing secrets.")
