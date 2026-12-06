package store

import (
	"context"

	"github.com/jackc/pgx/v5"
)

// IAMAccess is an application-owned membership snapshot, not a JWT claim.
// It is resolved from active users, tenants and memberships on every lookup.
type IAMAccess struct {
	UserID string
	TenantID string
	MembershipID string
	Roles []string
	Permissions []string
}

type iamQuerier interface {
	QueryRow(context.Context,string,...any) pgx.Row
}

func (s *Store) ResolveCustomerAccess(ctx context.Context, issuer, subject, tenantID string) (IAMAccess,error) {
	return resolveCustomerAccess(ctx,s.pool,issuer,subject,tenantID)
}

func resolveCustomerAccess(ctx context.Context,q iamQuerier,issuer,subject,tenantID string)(IAMAccess,error){
	var a IAMAccess
	err:=q.QueryRow(ctx,`
		SELECT u.id::text,m.tenant_id::text,m.id::text,
			ARRAY(SELECT mr.role_code FROM iam_membership_roles mr
				WHERE mr.membership_id=m.id AND mr.tenant_id=m.tenant_id ORDER BY mr.role_code),
			ARRAY(SELECT DISTINCT rp.permission_code FROM iam_membership_roles mr
				JOIN iam_customer_role_permissions rp ON rp.role_code=mr.role_code
				WHERE mr.membership_id=m.id AND mr.tenant_id=m.tenant_id ORDER BY rp.permission_code)
		FROM iam_users u
		JOIN iam_tenant_memberships m ON m.user_id=u.id AND m.realm_kind=u.realm_kind
		JOIN tenants t ON t.id=m.tenant_id
		WHERE u.identity_issuer=$1 AND u.identity_subject=$2 AND m.tenant_id=$3
			AND u.realm_kind='CUSTOMER' AND u.status='ACTIVE'
			AND m.status='ACTIVE' AND t.status='ACTIVE'
	`,issuer,subject,tenantID).Scan(&a.UserID,&a.TenantID,&a.MembershipID,&a.Roles,&a.Permissions)
	return a,err
}
