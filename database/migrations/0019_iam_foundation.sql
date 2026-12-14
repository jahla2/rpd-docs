BEGIN;

-- Human identity grants are intentionally independent of legacy machine-key
-- roles. No human users, memberships or platform assignments are seeded.
CREATE TABLE IF NOT EXISTS iam_users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    identity_issuer text NOT NULL CHECK (length(identity_issuer) BETWEEN 1 AND 512 AND identity_issuer = btrim(identity_issuer)),
    identity_subject text NOT NULL CHECK (length(identity_subject) BETWEEN 1 AND 512 AND identity_subject = btrim(identity_subject)),
    realm_kind text NOT NULL CHECK (realm_kind IN ('CUSTOMER','WORKFORCE')),
    status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','SUSPENDED','REVOKED')),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(identity_issuer,identity_subject),
    UNIQUE(id,realm_kind)
);
CREATE TABLE IF NOT EXISTS iam_tenant_memberships (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    realm_kind text NOT NULL DEFAULT 'CUSTOMER' CHECK (realm_kind = 'CUSTOMER'),
    tenant_id uuid NOT NULL REFERENCES tenants(id),
    status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','SUSPENDED','REVOKED')),
    created_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY(user_id,realm_kind) REFERENCES iam_users(id,realm_kind),
    UNIQUE(user_id,tenant_id),
    UNIQUE(id,tenant_id)
);
CREATE TABLE IF NOT EXISTS iam_permissions (
    code text PRIMARY KEY
);
CREATE TABLE IF NOT EXISTS iam_customer_roles (
    code text PRIMARY KEY
);
CREATE TABLE IF NOT EXISTS iam_customer_role_permissions (
    role_code text NOT NULL REFERENCES iam_customer_roles(code),
    permission_code text NOT NULL REFERENCES iam_permissions(code),
    PRIMARY KEY(role_code,permission_code)
);
CREATE TABLE IF NOT EXISTS iam_membership_roles (
    membership_id uuid NOT NULL,
    tenant_id uuid NOT NULL,
    role_code text NOT NULL REFERENCES iam_customer_roles(code),
    FOREIGN KEY(membership_id,tenant_id) REFERENCES iam_tenant_memberships(id,tenant_id),
    PRIMARY KEY(membership_id,role_code)
);
CREATE TABLE IF NOT EXISTS iam_workforce_roles (
    code text PRIMARY KEY
);
CREATE TABLE IF NOT EXISTS iam_workforce_assignments (
    user_id uuid NOT NULL,
    realm_kind text NOT NULL DEFAULT 'WORKFORCE' CHECK (realm_kind = 'WORKFORCE'),
    role_code text NOT NULL REFERENCES iam_workforce_roles(code),
    FOREIGN KEY(user_id,realm_kind) REFERENCES iam_users(id,realm_kind),
    PRIMARY KEY(user_id,role_code)
);
INSERT INTO iam_permissions(code) VALUES
    ('audit:view'),
    ('billing:manage'),
    ('document:correct'),
    ('document:process'),
    ('document:upload'),
    ('document:view'),
    ('key:manage'),
    ('member:manage'),
    ('reconciliation:approve'),
    ('result:export'),
    ('schema:manage'),
    ('workflow:manage')
ON CONFLICT DO NOTHING;
INSERT INTO iam_customer_roles(code) VALUES
    ('OWNER'),
    ('ADMIN'),
    ('OPERATOR'),
    ('REVIEWER'),
    ('VIEWER'),
    ('DEVELOPER')
ON CONFLICT DO NOTHING;
INSERT INTO iam_customer_role_permissions(role_code,permission_code) VALUES
    ('OWNER','document:view'),
    ('OWNER','document:upload'),
    ('OWNER','document:process'),
    ('OWNER','document:correct'),
    ('OWNER','result:export'),
    ('OWNER','schema:manage'),
    ('OWNER','workflow:manage'),
    ('OWNER','key:manage'),
    ('OWNER','member:manage'),
    ('OWNER','billing:manage'),
    ('OWNER','audit:view'),
    ('ADMIN','document:view'),
    ('ADMIN','document:upload'),
    ('ADMIN','document:process'),
    ('ADMIN','document:correct'),
    ('ADMIN','result:export'),
    ('ADMIN','schema:manage'),
    ('ADMIN','workflow:manage'),
    ('ADMIN','key:manage'),
    ('ADMIN','member:manage'),
    ('ADMIN','audit:view'),
    ('OPERATOR','document:view'),
    ('OPERATOR','document:upload'),
    ('OPERATOR','document:process'),
    ('OPERATOR','result:export'),
    ('REVIEWER','document:view'),
    ('REVIEWER','document:correct'),
    ('REVIEWER','reconciliation:approve'),
    ('REVIEWER','result:export'),
    ('VIEWER','document:view'),
    ('DEVELOPER','key:manage')
ON CONFLICT DO NOTHING;
INSERT INTO iam_workforce_roles(code) VALUES
    ('PLATFORM_ADMIN'),('SECURITY_ADMIN'),('SUPPORT_AGENT'),('BILLING_ADMIN'),('AUDITOR')
ON CONFLICT DO NOTHING;

COMMIT;
