-- Phase 2: apply only after activate_sandbox.sql to a fresh isolated cluster.
\set ON_ERROR_STOP on
\getenv lookup_password RPD_RLS_LOOKUP_PASSWORD
BEGIN;
DO $guard$
BEGIN
    IF current_database() <> 'rpd_rls_sandbox' OR
       NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='rpd_rls_runtime') OR
       EXISTS (SELECT 1 FROM pg_roles WHERE rolname IN ('rpd_rls_lookup','rpd_rls_lookup_owner')) THEN
        RAISE EXCEPTION 'isolated phase 2 prerequisite missing';
    END IF;
END
$guard$;
CREATE ROLE rpd_rls_lookup LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE
    NOREPLICATION NOBYPASSRLS NOINHERIT PASSWORD :'lookup_password';
CREATE ROLE rpd_rls_lookup_owner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE
    NOREPLICATION NOBYPASSRLS NOINHERIT;
GRANT CONNECT ON DATABASE rpd_rls_sandbox TO rpd_rls_lookup;
GRANT USAGE ON SCHEMA public TO rpd_rls_lookup_owner;
GRANT USAGE ON SCHEMA rpd_security TO rpd_rls_lookup,rpd_rls_lookup_owner;
GRANT SELECT(id,tenant_id,name,key_prefix,secret_hash,role_code,status,expires_at)
    ON public.api_keys TO rpd_rls_lookup_owner;
GRANT SELECT(id,status) ON public.tenants TO rpd_rls_lookup_owner;
GRANT SELECT(role_code,permission_code) ON public.role_permissions TO rpd_rls_lookup_owner;
CREATE POLICY lookup_active_key ON public.api_keys FOR SELECT TO rpd_rls_lookup_owner
    USING(status='ACTIVE' AND (expires_at IS NULL OR expires_at>now()));
CREATE POLICY lookup_active_tenant ON public.tenants FOR SELECT TO rpd_rls_lookup_owner
    USING(status='ACTIVE');

-- Non-login owner has only the exact columns and SELECT policies needed.
-- Lookup callers have EXECUTE only, never direct API-key table access.
CREATE FUNCTION rpd_security.lookup_active_key(prefix text)
RETURNS TABLE(key_id text,tenant_id text,key_name text,key_prefix text,secret_hash text,
    role_code text,status text,expires_at timestamptz,permissions text[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog
AS $fn$
    SELECT k.id::text,k.tenant_id::text,k.name,k.key_prefix,k.secret_hash::text,
           k.role_code,k.status,k.expires_at,
           ARRAY(SELECT rp.permission_code FROM public.role_permissions rp
                 WHERE rp.role_code=k.role_code ORDER BY rp.permission_code)
    FROM public.api_keys k JOIN public.tenants t ON t.id=k.tenant_id
    WHERE prefix ~ '^[a-f0-9]{12}$' AND k.key_prefix=prefix
      AND k.status='ACTIVE' AND t.status='ACTIVE'
      AND (k.expires_at IS NULL OR k.expires_at>now())
$fn$;
ALTER FUNCTION rpd_security.lookup_active_key(text) OWNER TO rpd_rls_lookup_owner;
REVOKE ALL ON FUNCTION rpd_security.lookup_active_key(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION rpd_security.lookup_active_key(text) TO rpd_rls_lookup;
-- Dedicated HTTP read runtime does not need the phase 1 write grants.
-- Keep phase 1 unchanged for its own tests; phase 2 removes them after those tests.
REVOKE INSERT(id,tenant_id,original_filename,mime_type,sha256,storage_uri),
       UPDATE(original_filename) ON public.documents FROM rpd_rls_runtime;
COMMIT;
