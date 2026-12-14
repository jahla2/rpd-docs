#!/usr/bin/env bash
set -euo pipefail

# Verified upstream multi-platform image digest, not a mutable tag.
image='ghcr.io/gitleaks/gitleaks:v8.30.1@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f'
root="$(git rev-parse --show-toplevel)"
test "$(git -C "$root" rev-parse --is-shallow-repository)" = false || {
  echo 'Secret history scan requires a non-shallow checkout.' >&2; exit 1;
}
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
mkdir -p "$scratch/policy" "$scratch/fixture" "$scratch/tree"
# Trusted CI policy, independent of any scanned repository configuration or
# inline allow comments. No broad allowlist and no baseline suppression.
cat > "$scratch/policy/gitleaks.toml" <<'TOML'
title = "RPD Docs secret detection"
[extend]
useDefault = true

[[rules]]
id = "rpd-api-key"
description = "RPD Docs machine API key"
regex = '''\brpd_[a-f0-9]{12}_[A-Za-z0-9_-]{43}\b'''
TOML
# Exact historical false positive: reviewed documentation prose at line 28.
# No credential was present. Current source has been reworded; other matches,
# including future changes to this file, still fail the gate.
printf '%s\n' '7b15dd9a4e524f58122462043cb8559f91cb4dbc:docs/security/bff-local-setup.md:generic-api-key:28' > "$scratch/policy/empty.ignore"

# Verify the complete tracked tree is free of private local file paths.
git -C "$root" ls-files -z | python3 -c '
import sys
from pathlib import PurePosixPath
for raw in sys.stdin.buffer.read().split(b"\0"):
    if not raw:
        continue
    path = PurePosixPath(raw.decode("utf-8", errors="surrogateescape"))
    if (path.name == ".env" or
        (path.name.startswith(".env.") and path.name != ".env.example") or
        path.parts[0] in {".venv-test", "real-pdf-fixtures", "smoke_test_new_pdfs.py"}):
        sys.exit("Tracked private path detected; review locally without publishing its contents.")
'
# Scan the checked-out tracked tree separately from reachable Git history.
git -C "$root" archive HEAD | tar -x -C "$scratch/tree"
git -C "$root" log --all -1 --format=%H >/dev/null
docker pull "$image" >/dev/null

scan() {
  local mode="$1" source="$2"; shift 2
  docker run --rm --network none --cap-drop ALL --security-opt no-new-privileges \
    --read-only --tmpfs /tmp:rw,nosuid,size=64m \
    --user "$(id -u):$(id -g)" -e HOME=/tmp \
    -v "$source:/scan:ro" -v "$scratch/policy:/policy:ro" \
    "$image" "$mode" --config /policy/gitleaks.toml \
    --gitleaks-ignore-path /policy/empty.ignore --ignore-gitleaks-allow \
    --redact=100 --exit-code=42 --no-banner --no-color "$@" /scan
}

# Use an ephemeral synthetic token, never commit a token-shaped fixture.
python3 -c 'import secrets; print("rpd_" + secrets.token_hex(6) + "_" + secrets.token_urlsafe(32))' > "$scratch/fixture/sample.txt"
set +e
scan dir "$scratch/fixture" >"$scratch/probe.log" 2>&1
status=$?
set -e
if [ "$status" -ne 42 ]; then
  echo "Secret scanner synthetic-positive self-test failed (exit $status)." >&2
  # Only this isolated synthetic fixture may produce diagnostic output.
  python3 -c 'import pathlib,sys; log=pathlib.Path(sys.argv[1]).read_text(errors="replace"); token=pathlib.Path(sys.argv[2]).read_text().strip(); print(log.replace(token,"[SYNTHETIC TOKEN REDACTED]"),file=sys.stderr)' "$scratch/probe.log" "$scratch/fixture/sample.txt"
  exit 1
fi
rm "$scratch/fixture/sample.txt"
printf '%s\n' 'ordinary synthetic content' > "$scratch/fixture/clean.txt"
if ! scan dir "$scratch/fixture" >"$scratch/probe-clean.log" 2>&1; then
  echo 'Secret scanner synthetic-negative self-test failed.' >&2
  exit 1
fi
echo 'Secret scanner positive and negative self-tests passed.'

run_gate() {
  local label="$1" mode="$2" source="$3"; shift 3
  local status=0
  scan "$mode" "$source" --verbose "$@" >"$scratch/$label.log" 2>&1 || status=$?
  if [ "$status" -eq 42 ]; then
    echo "$label: potential credential detected; perform restricted local triage." >&2
    # Restricted diagnostics for known IAM-05 source paths only. Never emit
    # findings, code, arbitrary filenames or credential values.
    python3 - "$scratch/$label.log" <<'PY'
import re, sys
from pathlib import Path
known = {
    "apps/web/package-lock.json", "apps/web/package.json",
    "apps/web/src/security/local-config.ts", "apps/web/src/security/local-session.ts",
    "apps/web/src/security/local-oidc.ts", "apps/web/src/app/auth/[...flow]/route.ts",
    "apps/web/src/app/identity-preview/[realm]/page.tsx",
    "apps/web/tests/bff-session.unit.test.ts", "apps/web/identity-tests/bff.spec.ts",
    "apps/web/playwright.identity.config.ts", "docs/security/bff-local-setup.md",
}
rule = "unknown"
known_path = None
for line in Path(sys.argv[1]).read_text(errors="replace").splitlines():
    m = re.match(r"\s*RuleID:\s*([a-z0-9-]{1,80})\s*$", line)
    if m:
        rule = m.group(1)
    m = re.match(r"\s*File:\s*(.+?)\s*$", line)
    if m:
        path = m.group(1).removeprefix("/scan/").removeprefix("./")
        if path in known:
            known_path = path
        else:
            known_path = None
    m = re.match(r"\s*Line:\s*([0-9]{1,7})\s*$", line)
    if m and known_path:
        print("Restricted finding location:", known_path, "line:", m.group(1), "rule:", rule)
        known_path = None
PY

    return 1
  elif [ "$status" -ne 0 ]; then
    echo "$label: scanner execution failed; gate not verified." >&2
    return 1
  fi
  echo "$label: no findings under the configured rules."
}

# Do not upload or print raw scanner reports, filenames or matches.
failed=0
run_gate tracked-tree dir "$scratch/tree" || failed=1
run_gate reachable-history git "$root" --log-opts="--all" || failed=1
exit "$failed"
