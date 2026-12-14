-- Phase 2B, disposable sandbox only; not a normal migration.
\set ON_ERROR_STOP on
\getenv ocr_password RPD_RLS_OCR_PASSWORD
\getenv recon_password RPD_RLS_RECON_PASSWORD
BEGIN;
DO $guard$
BEGIN
 IF current_database()<>'rpd_rls_sandbox' OR
    NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='rpd_rls_lookup') OR
    EXISTS (SELECT 1 FROM pg_roles WHERE rolname IN ('rpd_rls_ocr','rpd_rls_recon')) THEN
   RAISE EXCEPTION 'isolated worker prerequisites missing';
 END IF;
END
$guard$;
CREATE ROLE rpd_rls_ocr LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT PASSWORD :'ocr_password';
CREATE ROLE rpd_rls_recon LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT PASSWORD :'recon_password';
GRANT CONNECT ON DATABASE rpd_rls_sandbox TO rpd_rls_ocr,rpd_rls_recon;
GRANT USAGE ON SCHEMA public,rpd_security TO rpd_rls_ocr,rpd_rls_recon;
GRANT EXECUTE ON FUNCTION rpd_security.current_tenant() TO rpd_rls_ocr,rpd_rls_recon;
CREATE POLICY worker_tenant ON public.tenants FOR SELECT TO rpd_rls_ocr,rpd_rls_recon USING(id=rpd_security.current_tenant());
CREATE POLICY ocr_documents ON public.documents FOR SELECT TO rpd_rls_ocr USING(tenant_id=rpd_security.current_tenant());
CREATE POLICY ocr_jobs ON public.processing_jobs FOR SELECT TO rpd_rls_ocr USING(tenant_id=rpd_security.current_tenant());
CREATE POLICY ocr_outbox ON public.outbox_messages FOR SELECT TO rpd_rls_ocr USING(tenant_id=rpd_security.current_tenant() AND subject='document.preprocess');
CREATE POLICY recon_outbox ON public.outbox_messages FOR SELECT TO rpd_rls_recon USING(tenant_id=rpd_security.current_tenant() AND subject='reconciliation.run');
CREATE POLICY recon_runs ON public.reconciliation_runs FOR SELECT TO rpd_rls_recon USING(tenant_id=rpd_security.current_tenant());
CREATE POLICY ocr_steps ON public.job_steps FOR ALL TO rpd_rls_ocr USING(tenant_id=rpd_security.current_tenant() AND step_name='PIPELINE') WITH CHECK(tenant_id=rpd_security.current_tenant() AND step_name='PIPELINE');
CREATE POLICY ocr_attempts ON public.job_attempts FOR ALL TO rpd_rls_ocr USING(tenant_id=rpd_security.current_tenant() AND step_name='PIPELINE') WITH CHECK(tenant_id=rpd_security.current_tenant() AND step_name='PIPELINE');
GRANT SELECT(id,status) ON public.tenants TO rpd_rls_ocr,rpd_rls_recon;
GRANT SELECT(id,tenant_id) ON public.documents TO rpd_rls_ocr;
GRANT SELECT(id,tenant_id,document_id,run_id,status) ON public.processing_jobs TO rpd_rls_ocr;
GRANT SELECT(tenant_id,subject,message_key,payload_json) ON public.outbox_messages TO rpd_rls_ocr,rpd_rls_recon;
GRANT SELECT(id,tenant_id,status,cancel_requested) ON public.reconciliation_runs TO rpd_rls_recon;
GRANT SELECT ON public.job_steps,public.job_attempts TO rpd_rls_ocr;
GRANT INSERT(tenant_id,job_id,run_id,step_name,status,attempt_count,started_at,idempotency_key,updated_at),
 UPDATE(status,attempt_count,started_at,completed_at,last_error,updated_at) ON public.job_steps TO rpd_rls_ocr;
GRANT INSERT(tenant_id,job_id,run_id,step_name,attempt_number,status,started_at),
 UPDATE(status,completed_at,last_error) ON public.job_attempts TO rpd_rls_ocr;
ALTER TABLE public.processing_jobs ADD CONSTRAINT worker_job_scope_unique UNIQUE(tenant_id,id,run_id);
ALTER TABLE public.job_steps ADD CONSTRAINT worker_step_parent_fk FOREIGN KEY(tenant_id,job_id,run_id) REFERENCES public.processing_jobs(tenant_id,id,run_id);
ALTER TABLE public.job_attempts ADD CONSTRAINT worker_attempt_parent_fk FOREIGN KEY(tenant_id,job_id,run_id) REFERENCES public.processing_jobs(tenant_id,id,run_id);
-- No financial writes, artifact access, deletes, queue publishing or full OCR execution.
COMMIT;
