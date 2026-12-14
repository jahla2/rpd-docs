-- Isolated synthetic integration only. Apply after runtime_read_sandbox.sql.
\set ON_ERROR_STOP on
BEGIN;
DO $guard$
BEGIN
 IF current_database()<>'rpd_rls_sandbox' OR NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='rpd_rls_lookup')
 OR EXISTS(SELECT 1 FROM pg_roles WHERE rolname='rpd_preview_membership_owner') THEN
  RAISE EXCEPTION 'isolated preview prerequisites missing';
 END IF;
END
$guard$;
CREATE ROLE rpd_preview_membership_owner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT;
GRANT USAGE ON SCHEMA public,rpd_security TO rpd_preview_membership_owner;
GRANT EXECUTE ON FUNCTION rpd_security.current_tenant() TO rpd_preview_membership_owner;
GRANT SELECT(id,identity_issuer,identity_subject,realm_kind,status) ON public.iam_users TO rpd_preview_membership_owner;
GRANT SELECT(id,user_id,realm_kind,tenant_id,status) ON public.iam_tenant_memberships TO rpd_preview_membership_owner;
GRANT SELECT(membership_id,tenant_id,role_code) ON public.iam_membership_roles TO rpd_preview_membership_owner;
GRANT SELECT(role_code,permission_code) ON public.iam_customer_role_permissions TO rpd_preview_membership_owner;
GRANT SELECT(id,status) ON public.tenants TO rpd_preview_membership_owner;
CREATE POLICY preview_membership ON public.iam_tenant_memberships FOR SELECT TO rpd_preview_membership_owner USING(tenant_id=rpd_security.current_tenant());
CREATE POLICY preview_roles ON public.iam_membership_roles FOR SELECT TO rpd_preview_membership_owner USING(tenant_id=rpd_security.current_tenant());
CREATE POLICY preview_tenant ON public.tenants FOR SELECT TO rpd_preview_membership_owner USING(id=rpd_security.current_tenant() AND status='ACTIVE');
CREATE FUNCTION rpd_security.customer_can_view(issuer text,subject text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog
AS $fn$
 SELECT EXISTS(SELECT 1 FROM public.iam_users u
 JOIN public.iam_tenant_memberships m ON m.user_id=u.id AND m.realm_kind=u.realm_kind
 JOIN public.tenants t ON t.id=m.tenant_id
 JOIN public.iam_membership_roles mr ON mr.membership_id=m.id AND mr.tenant_id=m.tenant_id
 JOIN public.iam_customer_role_permissions rp ON rp.role_code=mr.role_code
 WHERE u.identity_issuer=issuer AND u.identity_subject=subject
 AND issuer='http://127.0.0.1:8180/realms/rpd-customers'
 AND u.realm_kind='CUSTOMER' AND u.status='ACTIVE' AND m.status='ACTIVE'
 AND t.status='ACTIVE' AND m.tenant_id=rpd_security.current_tenant()
 AND rp.permission_code='document:view')
$fn$;
ALTER FUNCTION rpd_security.customer_can_view(text,text) OWNER TO rpd_preview_membership_owner;
REVOKE ALL ON FUNCTION rpd_security.customer_can_view(text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION rpd_security.customer_can_view(text,text) TO rpd_rls_runtime;
COMMIT;
