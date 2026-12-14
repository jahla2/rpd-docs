-- OPT-IN: fresh isolated PostgreSQL cluster only. NOT a normal migration.
\set ON_ERROR_STOP on
\getenv runtime_password RPD_RLS_RUNTIME_PASSWORD
BEGIN;
DO $guard$
BEGIN
    IF current_database() <> 'rpd_rls_sandbox' THEN
        RAISE EXCEPTION 'RLS activation restricted to disposable sandbox';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='rpd_rls_runtime') THEN
        RAISE EXCEPTION 'sandbox role already exists; use a fresh isolated cluster';
    END IF;
END
$guard$;
CREATE ROLE rpd_rls_runtime LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE
    NOREPLICATION NOBYPASSRLS NOINHERIT PASSWORD :'runtime_password';
REVOKE ALL ON DATABASE rpd_rls_sandbox FROM PUBLIC;
GRANT CONNECT ON DATABASE rpd_rls_sandbox TO rpd_rls_runtime;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO rpd_rls_runtime;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, rpd_rls_runtime;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM PUBLIC, rpd_rls_runtime;
CREATE SCHEMA rpd_security;
REVOKE ALL ON SCHEMA rpd_security FROM PUBLIC;
GRANT USAGE ON SCHEMA rpd_security TO rpd_rls_runtime;

-- Custom GUC is trusted application context, not cryptographic identity.
CREATE FUNCTION rpd_security.current_tenant() RETURNS uuid
LANGUAGE sql STABLE SECURITY INVOKER SET search_path=pg_catalog
AS $fn$
    SELECT CASE WHEN current_setting('app.tenant_id',true)
        ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        THEN NULLIF(current_setting('app.tenant_id',true),'')::uuid
        ELSE NULL::uuid END
$fn$;
REVOKE ALL ON FUNCTION rpd_security.current_tenant() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION rpd_security.current_tenant() TO rpd_rls_runtime;

DO $policy$
DECLARE
    expected text[] := ARRAY['agent_runs', 'api_keys', 'artifacts', 'audit_events', 'document_classifications', 'document_line_items', 'document_types', 'document_versions', 'documents', 'erp_datasets', 'erp_imports', 'erp_records', 'exports', 'extracted_fields', 'field_definitions', 'iam_membership_roles', 'iam_tenant_memberships', 'job_attempts', 'job_events', 'job_steps', 'layout_profiles', 'mapping_templates', 'matches', 'ocr_runs', 'outbox_messages', 'output_profiles', 'processing_jobs', 'processing_pages', 'reconciliation_events', 'reconciliation_exceptions', 'reconciliation_match_group_members', 'reconciliation_match_groups', 'reconciliation_run_items', 'reconciliation_runs', 'review_tasks', 'supplier_aliases', 'suppliers', 'validation_results'];
    actual text[];
    tbl text;
BEGIN
    SELECT array_agg(c.relname::text ORDER BY c.relname::text COLLATE "C") INTO actual
      FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      JOIN pg_attribute a ON a.attrelid=c.oid
      WHERE n.nspname='public' AND c.relkind IN ('r','p')
        AND a.attname='tenant_id' AND a.attnum>0 AND NOT a.attisdropped
        AND a.atttypid='uuid'::regtype;
    IF actual IS DISTINCT FROM expected THEN
        RAISE EXCEPTION 'tenant inventory drift: review migration and policy coverage';
    END IF;
    FOREACH tbl IN ARRAY expected LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',tbl);
        EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY',tbl);
        EXECUTE format('CREATE POLICY tenant_scope ON public.%I FOR ALL TO rpd_rls_runtime USING (tenant_id = rpd_security.current_tenant()) WITH CHECK (tenant_id = rpd_security.current_tenant())',tbl);
    END LOOP;
END
$policy$;
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenants FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON public.tenants FOR ALL TO rpd_rls_runtime
    USING (id=rpd_security.current_tenant()) WITH CHECK (id=rpd_security.current_tenant());
ALTER TABLE public.documents ADD CONSTRAINT rls_documents_tenant_id_unique UNIQUE(tenant_id,id);
ALTER TABLE public.processing_jobs ADD CONSTRAINT rls_jobs_document_tenant_fk
    FOREIGN KEY(tenant_id,document_id) REFERENCES public.documents(tenant_id,id);
ALTER TABLE public.artifacts ADD CONSTRAINT rls_artifacts_document_tenant_fk
    FOREIGN KEY(tenant_id,document_id) REFERENCES public.documents(tenant_id,id);
-- Narrow slice: no delete/truncate, no worker/queue/identity grants.
GRANT SELECT ON public.documents,public.processing_jobs,public.artifacts TO rpd_rls_runtime;
GRANT INSERT(id,tenant_id,original_filename,mime_type,sha256,storage_uri)
    ON public.documents TO rpd_rls_runtime;
GRANT UPDATE(original_filename) ON public.documents TO rpd_rls_runtime;
COMMIT;
