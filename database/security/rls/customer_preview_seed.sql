-- Operator explicitly supplies a synthetic Keycloak subject.
\set ON_ERROR_STOP on
BEGIN;
DO $guard$
BEGIN
 IF current_database()<>'rpd_rls_sandbox' OR to_regprocedure('rpd_security.customer_can_view(text,text)') IS NULL THEN
  RAISE EXCEPTION 'preview only';
 END IF;
END
$guard$;
INSERT INTO public.tenants(id,name) VALUES
 ('a1000000-0000-4000-8000-000000000001','Synthetic company A'),
 ('a1000000-0000-4000-8000-000000000002','Synthetic company B')
ON CONFLICT(id) DO NOTHING;
INSERT INTO public.documents(id,tenant_id,original_filename,mime_type,sha256,document_type,status,storage_uri)
VALUES
 ('a2000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','sample-company-a.pdf','application/pdf',repeat('a',64),'invoice','QUEUED','synthetic://not-a-file'),
 ('a2000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000002','sample-company-b.pdf','application/pdf',repeat('b',64),'invoice','QUEUED','synthetic://not-a-file')
ON CONFLICT(id) DO NOTHING;
INSERT INTO public.processing_jobs(id,tenant_id,document_id,run_id,status)
VALUES
 ('a3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','a4000000-0000-4000-8000-000000000001','QUEUED'),
 ('a3000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000002','a2000000-0000-4000-8000-000000000002','a4000000-0000-4000-8000-000000000002','QUEUED')
ON CONFLICT(id) DO NOTHING;
INSERT INTO public.iam_users(identity_issuer,identity_subject,realm_kind)
VALUES('http://127.0.0.1:8180/realms/rpd-customers',:'subject','CUSTOMER')
ON CONFLICT(identity_issuer,identity_subject) DO NOTHING;
INSERT INTO public.iam_tenant_memberships(user_id,tenant_id)
SELECT id,'a1000000-0000-4000-8000-000000000001' FROM public.iam_users
WHERE identity_issuer='http://127.0.0.1:8180/realms/rpd-customers' AND identity_subject=:'subject' AND realm_kind='CUSTOMER'
ON CONFLICT(user_id,tenant_id) DO NOTHING;
INSERT INTO public.iam_membership_roles(membership_id,tenant_id,role_code)
SELECT m.id,m.tenant_id,'VIEWER' FROM public.iam_tenant_memberships m JOIN public.iam_users u ON u.id=m.user_id
WHERE u.identity_issuer='http://127.0.0.1:8180/realms/rpd-customers' AND u.identity_subject=:'subject'
 AND m.tenant_id='a1000000-0000-4000-8000-000000000001'
ON CONFLICT(membership_id,role_code) DO NOTHING;
COMMIT;
