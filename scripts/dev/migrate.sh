#!/bin/sh
# Disposable local database initializer. Refuse partial or changed schema.
set -eu
case "$RPD_MIGRATION_MODE:$PGDATABASE:$PGHOST:$PGUSER" in
  processing:rpd:postgres:rpd) set -- /migrations/*.sql ;;
  preview:rpd_rls_sandbox:preview-db:preview_owner)
    set -- /migrations/*.sql /rls/activate_sandbox.sql /rls/runtime_read_sandbox.sql /rls/customer_preview.sql ;;
  *) echo "Unexpected local migration destination" >&2; exit 1 ;;
esac
for migration do
  [ -f "$migration" ] || { echo "Migration input missing" >&2; exit 1; }
done
inventory="$(sha256sum "$@")"
manifest="$(printf '%s\n' "$inventory" | sha256sum | cut -d ' ' -f 1)"
query() { psql -X -qAt -v ON_ERROR_STOP=1 -c "$1"; }
if [ "$(query "SELECT to_regclass('rpd_dev_bootstrap.completed') IS NOT NULL")" = t ]; then
  [ "$(query 'SELECT manifest FROM rpd_dev_bootstrap.completed')" = "$manifest" ] || {
    echo "Migration inventory changed; use reviewed local upgrade or a fresh disposable project" >&2; exit 1;
  }
  echo "Existing local migration inventory verified"
  exit 0
fi
[ "$(query "SELECT count(*) FROM pg_tables WHERE schemaname='public'")" = 0 ] || {
  echo "Partial or unrecognized local schema; refusing migration" >&2; exit 1;
}
for migration do
  psql -X -q -v ON_ERROR_STOP=1 -f "$migration"
done
# sha256sum emits only hexadecimal; no user-provided SQL fragments.
query "CREATE SCHEMA rpd_dev_bootstrap; CREATE TABLE rpd_dev_bootstrap.completed(manifest text NOT NULL); INSERT INTO rpd_dev_bootstrap.completed VALUES ('$manifest'); REVOKE ALL ON SCHEMA rpd_dev_bootstrap FROM PUBLIC;"
echo "Local migration inventory initialized"
