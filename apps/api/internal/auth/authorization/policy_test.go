package authorization

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/jahla2/rpd-docs/apps/api/internal/auth/oidc"
	"github.com/jahla2/rpd-docs/apps/api/internal/store"
)

const (
	tenantA="00000000-0000-0000-0000-000000000001"
	tenantB="00000000-0000-0000-0000-000000000002"
	userA="00000000-0000-0000-0000-000000000003"
	userB="00000000-0000-0000-0000-000000000004"
	member="00000000-0000-0000-0000-000000000005"
	resource="00000000-0000-0000-0000-000000000006"
	issuer="https://identity.example.invalid/realms/rpd-customers"
)
type fixture struct{ access store.IAMAccess;err error;calls int }
func(f *fixture)ResolveCustomerAccess(_ context.Context,iss,sub,tenant string)(store.IAMAccess,error){
	f.calls++;if iss!=issuer||sub!="synthetic-subject"||tenant!=tenantA{return store.IAMAccess{},errors.New("missing membership")};return f.access,f.err
}
func identity()oidc.Identity{return oidc.Identity{Issuer:issuer,Subject:"synthetic-subject",ClientID:"rpd-web",ExpiresAt:time.Now().Add(time.Minute)}}
func access(roles,grants []string)store.IAMAccess{return store.IAMAccess{UserID:userA,TenantID:tenantA,MembershipID:member,Roles:roles,Permissions:grants}}

func TestResolverDeniesUnverifiedMembership(t *testing.T){
	tests:=[]struct{name string; mutate func(*oidc.Identity,*fixture,*string);allow bool}{
		{"active",func(*oidc.Identity,*fixture,*string){},true},
		{"workforce issuer",func(i *oidc.Identity,_ *fixture,_ *string){i.Issuer="https://identity.example.invalid/realms/rpd-platform"},false},
		{"wrong client",func(i *oidc.Identity,_ *fixture,_ *string){i.ClientID="rpd-platform-web"},false},
		{"expired",func(i *oidc.Identity,_ *fixture,_ *string){i.ExpiresAt=time.Now().Add(-time.Second)},false},
		{"missing subject",func(i *oidc.Identity,_ *fixture,_ *string){i.Subject=""},false},
		{"wrong tenant",func(_ *oidc.Identity,_ *fixture,s *string){*s=tenantB},false},
		{"invalid tenant",func(_ *oidc.Identity,_ *fixture,s *string){*s="not-a-uuid"},false},
		{"suspended membership or missing user",func(_ *oidc.Identity,f *fixture,_ *string){f.err=errors.New("no rows")},false},
		{"store returns wrong tenant",func(_ *oidc.Identity,f *fixture,_ *string){f.access.TenantID=tenantB},false},
		{"no roles",func(_ *oidc.Identity,f *fixture,_ *string){f.access.Roles=nil},false},
	}
	for _,tc:=range tests{t.Run(tc.name,func(t *testing.T){
		i:=identity();tenant:=tenantA;f:=&fixture{access:access([]string{"VIEWER"},[]string{"document:view"})}
		tc.mutate(&i,f,&tenant)
		_,err:= (Resolver{Store:f,Issuer:issuer,ClientID:"rpd-web"}).ResolveCustomer(context.Background(),i,tenant)
		if (err==nil)!=tc.allow{t.Fatal("unexpected membership decision")}
	})}
}
func TestContextualPermissions(t *testing.T){
	full:=Context{ResourceID:resource,ResourceTenantID:tenantA,ValidationPassed:true,SourceEvidenceVerified:true,PreparedByUserID:userB,FreshStepUpVerified:true}
	tests:=[]struct{name string;roles,grants []string;action Action;change func(*Context);allow bool}{
		{"viewer reads",[]string{"VIEWER"},[]string{"document:view"},ViewDocument,nil,true},
		{"viewer cannot upload",[]string{"VIEWER"},[]string{"document:view"},UploadDocument,func(c *Context){c.ResourceID=""},false},
		{"operator uploads",[]string{"OPERATOR"},[]string{"document:upload"},UploadDocument,func(c *Context){c.ResourceID=""},true},
		{"other tenant",[]string{"VIEWER"},[]string{"document:view"},ViewDocument,func(c *Context){c.ResourceTenantID=tenantB},false},
		{"missing resource",[]string{"VIEWER"},[]string{"document:view"},ViewDocument,func(c *Context){c.ResourceID=""},false},
		{"read not export",[]string{"VIEWER"},[]string{"document:view"},ExportResult,nil,false},
		{"reviewer approval",[]string{"REVIEWER"},[]string{"reconciliation:approve"},ApproveReconciliation,nil,true},
		{"self approval",[]string{"REVIEWER"},[]string{"reconciliation:approve"},ApproveReconciliation,func(c *Context){c.PreparedByUserID=userA},false},
		{"unknown preparer",[]string{"REVIEWER"},[]string{"reconciliation:approve"},ApproveReconciliation,func(c *Context){c.PreparedByUserID=""},false},
		{"validation failed",[]string{"REVIEWER"},[]string{"reconciliation:approve"},ApproveReconciliation,func(c *Context){c.ValidationPassed=false},false},
		{"no evidence",[]string{"REVIEWER"},[]string{"reconciliation:approve"},ApproveReconciliation,func(c *Context){c.SourceEvidenceVerified=false},false},
		{"no step up",[]string{"REVIEWER"},[]string{"reconciliation:approve"},ApproveReconciliation,func(c *Context){c.FreshStepUpVerified=false},false},
		{"conflicting roles",[]string{"ADMIN","REVIEWER"},[]string{"reconciliation:approve"},ApproveReconciliation,nil,false},
		{"owner conflict",[]string{"OWNER","REVIEWER"},[]string{"reconciliation:approve"},ApproveReconciliation,nil,false},
		{"developer cannot mint key yet",[]string{"DEVELOPER"},[]string{"key:manage"},ManageKey,nil,false},
		{"admin cannot assign roles yet",[]string{"ADMIN"},[]string{"member:manage"},ManageMember,nil,false},
		{"unknown permission",[]string{"ADMIN"},[]string{"future:admin"},Action("future:admin"),nil,false},
	}
	for _,tc:=range tests{t.Run(tc.name,func(t *testing.T){
		f:=&fixture{access:access(tc.roles,tc.grants)}
		p,err:=(Resolver{Store:f,Issuer:issuer,ClientID:"rpd-web"}).ResolveCustomer(context.Background(),identity(),tenantA);if err!=nil{t.Fatal(err)}
		c:=full;if tc.change!=nil{tc.change(&c)}
		if (Authorize(p,tc.action,c)==nil)!=tc.allow{t.Fatal("unexpected policy decision")}
	})}
	if Authorize(Principal{},ViewDocument,full)==nil{t.Fatal("zero principal authorized")}
}
