"""Generate local-only credentials without displaying or overwriting them."""
import os
from pathlib import Path
import secrets

ROOT = Path(__file__).resolve().parents[2]
TARGET = ROOT / ".env.identity"
KEYS = (
    "RPD_IDENTITY_DB_BOOTSTRAP_PASSWORD",
    "RPD_IDENTITY_DB_PASSWORD",
    "RPD_IDENTITY_ADMIN_PASSWORD",
    "RPD_CUSTOMER_CLIENT_SECRET",
    "RPD_WORKFORCE_CLIENT_SECRET",
)

def main():
    try:
        fd = os.open(TARGET, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    except FileExistsError:
        print(".env.identity already exists; preserved.")
        return
    with os.fdopen(fd, "w", encoding="ascii") as f:
        for key in KEYS:
            f.write(f"{key}={secrets.token_hex(32)}\n")
    print("Generated .env.identity. Keep it private; never commit or reuse it.")

if __name__ == "__main__":
    main()
