package store

import (
	"context"
	"os"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"
)

// Runs only against the disposable CI database. All fixture writes roll back.
func TestIAMDatabaseMembership(t *testing.T){
	dsn:=os.Getenv("RPD_IAM_TEST_DATABASE_URL")
	if dsn==""{t.Skip("disposable IAM database not configured")}
	ctx,cancel:=context.WithTimeout(context.Background(),30*time.Second);defer cancel()
	conn,err:=pgx.Connect(ctx,dsn);if err!=nil{t.Fatal("test database unavailable")};defer conn.Close(ctx)
	tx,err:=conn.Begin(ctx);if err!=nil{t.Fatal(err)};defer tx.Rollback(ctx)
	exec:=func(sql string,args ...any){t.Helper();if _,err:=tx.Exec(ctx,sql,args...);err!=nil{t.Fatal(err)}}
	id:=func(sql string,args ...any)string{t.Helper();var s string;if err:=tx.QueryRow(ctx,sql,args...).Scan(&s);err!=nil{t.Fatal(err)};return s}
	a:=id("INSERT INTO tenants(name) VALUES('IAM synthetic A') RETURNING id::text")
	b:=id("INSERT INTO tenants(name) VALUES('IAM synthetic B') RETURNING id::text")
	const iss="https://identity.example.invalid/realms/rpd-customers"
	const wIss="https://identity.example.invalid/realms/rpd-platform"
	sub:=id("SELECT gen_random_uuid()::text")
	u:=id("INSERT INTO iam_users(identity_issuer,identity_subject,realm_kind) VALUES($1,$2,'CUSTOMER') RETURNING id::text",iss,sub)
	w:=id("INSERT INTO iam_users(identity_issuer,identity_subject,realm_kind) VALUES($1,$2,'WORKFORCE') RETURNING id::text",wIss,sub)
	m:=id("INSERT INTO iam_tenant_memberships(user_id,tenant_id) VALUES($1,$2) RETURNING id::text",u,a)
	exec("INSERT INTO iam_membership_roles(membership_id,tenant_id,role_code) VALUES($1,$2,'VIEWER')",m,a)
	exec("INSERT INTO iam_workforce_assignments(user_id,role_code) VALUES($1,'PLATFORM_ADMIN')",w)
	check:=func(issuer,tenant string,allow bool){t.Helper();got,e:=resolveCustomerAccess(ctx,tx,issuer,sub,tenant);if (e==nil)!=allow{t.Fatal("unexpected membership lookup result",e)};if allow&&(got.UserID!=u||got.TenantID!=a||got.MembershipID!=m||len(got.Permissions)!=1||got.Permissions[0]!="document:view"){t.Fatal("unexpected resolved grants")}}
	check(iss,a,true);check(iss,b,false);check(wIss,a,false)
	exec("UPDATE iam_tenant_memberships SET status='SUSPENDED' WHERE id=$1",m);check(iss,a,false)
	exec("UPDATE iam_tenant_memberships SET status='REVOKED' WHERE id=$1",m);check(iss,a,false)
	exec("UPDATE iam_tenant_memberships SET status='ACTIVE' WHERE id=$1",m)
	exec("UPDATE iam_users SET status='SUSPENDED' WHERE id=$1",u);check(iss,a,false)
	exec("UPDATE iam_users SET status='ACTIVE' WHERE id=$1",u)
	exec("UPDATE tenants SET status='SUSPENDED' WHERE id=$1",a);check(iss,a,false)
	exec("UPDATE tenants SET status='ACTIVE' WHERE id=$1",a);check(iss,a,true)
	reject:=func(sql string,args ...any){t.Helper();sp,e:=tx.Begin(ctx);if e!=nil{t.Fatal(e)};_,e=sp.Exec(ctx,sql,args...);_ = sp.Rollback(ctx);if e==nil{t.Fatal("invalid relationship accepted")}}
	reject("INSERT INTO iam_membership_roles(membership_id,tenant_id,role_code) VALUES($1,$2,'ADMIN')",m,b)
	reject("INSERT INTO iam_tenant_memberships(user_id,tenant_id) VALUES($1,$2)",w,a)
	reject("INSERT INTO iam_workforce_assignments(user_id,role_code) VALUES($1,'PLATFORM_ADMIN')",u)
	reject("INSERT INTO iam_users(identity_issuer,identity_subject,realm_kind) VALUES($1,$2,'CUSTOMER')",iss,sub)
}
