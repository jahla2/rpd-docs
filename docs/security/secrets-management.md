# Secrets management and supply-chain controls

Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

Store database passwords, signing keys, pepper, provider keys and storage credentials in approved runtime secret manager or protected deployment secrets; not Git, browser, images, logs, fixtures or NEXT_PUBLIC_* configuration. Use separate dev/staging/prod credentials with least privilege. Rotate and revoke; document owner, scope, expiry and emergency procedure without actual secret values.

CI: scan current tree and history with Gitleaks or equivalent; scan built browser assets using synthetic sentinel values and signature checks. Run dependency/SAST/container/SBOM scans with pinned actions, minimal permissions, protected branches and approved exception expiry. Never upload sensitive data or secret-containing scan output publicly. Verify .env.example contains placeholders only. If exposure occurs revoke immediately, assess impact and review history cleanup with owner; deletion of a commit alone is insufficient.

Acceptance: known synthetic leak blocks CI; no sentinel secret in bundle or runtime logs; rotation/revocation drill passes; expired exceptions block release. No claim scans have run yet.

## SEC-03 local source hygiene — 2026-12-06
Root ignore rules now cover .env.* variants (except .env.example), local .venv-test, real-pdf-fixtures and the private smoke script. Existing files are not deleted; ignore rules do not untrack previously tracked files or scan history. Full redacted scanner, browser bundle sentinel, runtime logging audit and rotation drill remain pending. No real secret or private fixture was read or committed.

## SEC-03 automated source gate — 2026-12-06
Added Security source gates workflow for PRs, working branch and main, read-only contents permission, full-history checkout without persisted credentials. Gitleaks v8.30.1 pinned to official image digest (https://github.com/gitleaks/gitleaks/pkgs/container/gitleaks/749221667?tag=v8.30.1), isolated scanner network disabled and read-only mounts, default rules plus RPD machine-key format. Ephemeral positive/negative self-tests distinguish detection from scanner errors. Scan archived tracked HEAD and reachable Git history; no raw logs/reports uploaded or printed; findings block the job and require restricted local triage. Local private path checks and root Docker context exclusions complement ignore rules. These controls do not scan unreachable history, private local files, live infrastructure, binary model contents or built browser bundles; no scan is perfect. Branch protection, review policy, rotation drill, browser bundle sentinel and deployment secret manager remain pending. New workflow CI pending; no claim of a clean repository yet. To reproduce on a clean Linux/WSL checkout with Docker and Python: bash scripts/security/scan_secrets.sh.
