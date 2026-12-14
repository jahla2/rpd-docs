-- Schema metadata only, no business rows.
SELECT c.relname AS table_name, a.attname AS scope_column,
       c.relrowsecurity AS rls_enabled, c.relforcerowsecurity AS rls_forced
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
JOIN pg_catalog.pg_attribute a ON a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped
WHERE n.nspname='public' AND c.relkind IN ('r','p')
  AND (a.attname='tenant_id' OR (c.relname='tenants' AND a.attname='id'))
ORDER BY c.relname;
SELECT conrelid::regclass AS child, confrelid::regclass AS parent,
       pg_get_constraintdef(oid) AS relationship
FROM pg_catalog.pg_constraint
WHERE contype='f' AND connamespace='public'::regnamespace
ORDER BY conrelid::regclass::text, conname;
SELECT c.relname AS view_name, c.relkind AS kind
FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relkind IN ('v','m') ORDER BY c.relname;
SELECT p.proname AS routine_name, p.prosecdef AS security_definer
FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='public' ORDER BY p.proname;
