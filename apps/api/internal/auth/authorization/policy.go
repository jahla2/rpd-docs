// Package authorization is the human IAM policy foundation. It is deliberately
// not wired to live HTTP routes until resource loading, revocation and RLS pass.
package authorization

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/jahla2/rpd-docs/apps/api/internal/auth/oidc"
	"github.com/jahla2/rpd-docs/apps/api/internal/store"
)

type Action string

const (
	ViewDocument Action = "document:view"
	UploadDocument Action = "document:upload"
	ProcessDocument Action = "document:process"
	CorrectDocument Action = "document:correct"
	ApproveReconciliation Action = "reconciliation:approve"
	ExportResult Action = "result:export"
	ManageSchema Action = "schema:manage"
	ManageWorkflow Action = "workflow:manage"
	ManageKey Action = "key:manage"
	ManageMember Action = "member:manage"
	ManageBilling Action = "billing:manage"
	ViewAudit Action = "audit:view"
)

var ErrDenied = errors.New("authorization denied")

type CustomerStore interface {
	ResolveCustomerAccess(context.Context,string,string,string)(store.IAMAccess,error)
}

type Resolver struct {
	Store CustomerStore
	Issuer string
	ClientID string
}

// Principal is intentionally opaque to callers. Only the resolver constructs it.
type Principal struct {
	userID, tenantID, membershipID string
	roles map[string]bool
	permissions map[Action]bool
	expiresAt time.Time
}

// ResolveCustomer accepts identity only from a trusted verifier at its call
// site. The caller must not construct Identity from request fields.
func (r Resolver) ResolveCustomer(ctx context.Context,id oidc.Identity,requestedTenant string)(Principal,error){
	if r.Store==nil||r.Issuer==""||r.ClientID==""||id.Issuer!=r.Issuer||id.ClientID!=r.ClientID||
		strings.TrimSpace(id.Subject)==""||!time.Now().Before(id.ExpiresAt)||!validUUID(requestedTenant){
		return Principal{},ErrDenied
	}
	a,err:=r.Store.ResolveCustomerAccess(ctx,id.Issuer,id.Subject,requestedTenant)
	if err!=nil||!validUUID(a.UserID)||!validUUID(a.MembershipID)||a.TenantID!=requestedTenant||len(a.Roles)==0{
		return Principal{},ErrDenied
	}
	p:=Principal{userID:a.UserID,tenantID:a.TenantID,membershipID:a.MembershipID,roles:map[string]bool{},permissions:map[Action]bool{},expiresAt:id.ExpiresAt}
	for _,role:=range a.Roles{p.roles[role]=true}
	for _,grant:=range a.Permissions{p.permissions[Action(grant)]=true}
	return p,nil
}

func validUUID(s string)bool{
	if len(s)!=36{return false}
	for i,c:=range s{
		if i==8||i==13||i==18||i==23{if c!='-'{return false};continue}
		if !(c>='0'&&c<='9'||c>='a'&&c<='f'){return false}
	}
	return s!="00000000-0000-0000-0000-000000000000"
}

// Context is trusted server-loaded resource and business state, not JSON
// accepted from the browser. A future transactional service must resolve it
// on the same operation and recheck revocation and financial state.
type Context struct {
	ResourceID string
	ResourceTenantID string
	ValidationPassed bool
	SourceEvidenceVerified bool
	PreparedByUserID string
	FreshStepUpVerified bool
}

// Authorize is pure and deny-by-default. Administrative mutations remain
// blocked until scoped delegation, MFA and audit are integrated.
func Authorize(p Principal,action Action,c Context)error{
	if !validUUID(p.userID)||!validUUID(p.tenantID)||!validUUID(p.membershipID)||!time.Now().Before(p.expiresAt)||
		c.ResourceTenantID!=p.tenantID||!p.permissions[action]{return ErrDenied}
	switch action{
	case UploadDocument:
		// The destination tenant is verified by the membership. No resource yet.
		if c.ResourceID!=""{return ErrDenied}
	case ViewDocument,ProcessDocument,CorrectDocument,ExportResult,ManageSchema,ManageWorkflow,ViewAudit:
		if !validUUID(c.ResourceID){return ErrDenied}
	case ApproveReconciliation:
		if !validUUID(c.ResourceID)||!p.roles["REVIEWER"]||p.roles["OWNER"]||p.roles["ADMIN"]||
			!validUUID(c.PreparedByUserID)||c.PreparedByUserID==p.userID||
			!c.ValidationPassed||!c.SourceEvidenceVerified||!c.FreshStepUpVerified{return ErrDenied}
	case ManageKey,ManageMember,ManageBilling:
		// A role grant is not sufficient to delegate or change sensitive state.
		return ErrDenied
	default:return ErrDenied
	}
	return nil
}
