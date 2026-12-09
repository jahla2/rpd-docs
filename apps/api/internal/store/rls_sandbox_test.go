package store

import (
	"context"
	"errors"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

func TestTenantUUID(t *testing.T){
	for _,v:=range []string{"","invalid","00000000-0000-0000-0000-000000000000","AAAAAAAA-0000-0000-0000-000000000001","00000000-0000-0000-0000-00000000000g"}{
		if validTenantUUID(v){t.Fatal("invalid tenant accepted")}
	}
	if !validTenantUUID("00000000-0000-0000-0000-000000000001"){t.Fatal("valid tenant rejected")}
}

func requireSQLState(t *testing.T,err error,state string){
	t.Helper()
	var pgErr *pgconn.PgError
	if !errors.As(err,&pgErr)||pgErr.Code!=state{t.Fatalf("expected SQLSTATE %s; got %v",state,err)}
}

func TestRLSSandbox(t *testing.T){
	dsn:=os.Getenv("RPD_RLS_TEST_DATABASE_URL")
	adminDSN:=os.Getenv("RPD_RLS_TEST_OWNER_URL")
	if dsn==""||adminDSN==""{t.Skip("disposable RLS sandbox not configured")}
	ctx,cancel:=context.WithTimeout(context.Background(),45*time.Second);defer cancel()
	cfg,err:=pgx.ParseConfig(adminDSN);if err!=nil||cfg.Database!="rpd_rls_sandbox"{t.Fatal("invalid sandbox owner configuration")}
	admin,err:=pgx.ConnectConfig(ctx,cfg);if err!=nil{t.Fatal("sandbox owner unavailable")};defer admin.Close(ctx)
	var privileged bool
	if err=admin.QueryRow(ctx,"SELECT current_database()='rpd_rls_sandbox' AND rolsuper FROM pg_roles WHERE rolname=current_user").Scan(&privileged);err!=nil||!privileged{t.Fatal("expected disposable migration owner")}
	s,err:=NewRLSSandbox(ctx,dsn);if err!=nil{t.Fatal("restricted login unavailable",err)};defer s.Close()
	if _,err=NewRLSSandbox(ctx,adminDSN);err==nil{t.Fatal("owner connection accepted")}
	const a="10000000-0000-0000-0000-000000000001"
	const b="10000000-0000-0000-0000-000000000002"
	const da="20000000-0000-0000-0000-000000000001"
	const db="20000000-0000-0000-0000-000000000002"
	const extra="20000000-0000-0000-0000-000000000003"
	hash:=strings.Repeat("a",64)
	exec:=func(sql string,args ...any){t.Helper();if _,e:=admin.Exec(ctx,sql,args...);e!=nil{t.Fatal(e)}}
	exec("INSERT INTO tenants(id,name) VALUES($1,'RLS synthetic A'),($2,'RLS synthetic B')",a,b)
	for _,x:=range []struct{tenant,doc string}{{a,da},{b,db}}{
		exec("INSERT INTO documents(id,tenant_id,original_filename,mime_type,sha256,storage_uri) VALUES($1,$2,'sample.pdf','application/pdf',$3,'synthetic://sample')",x.doc,x.tenant,hash)
		exec("INSERT INTO processing_jobs(tenant_id,document_id,run_id) VALUES($1,$2,gen_random_uuid())",x.tenant,x.doc)
		exec("INSERT INTO artifacts(tenant_id,document_id,artifact_type,storage_uri) VALUES($1,$2,'ORIGINAL','synthetic://sample')",x.tenant,x.doc)
	}
	t.Run("tenant-scoped adapter",func(t *testing.T){
		d,e:=s.GetDocument(ctx,a,da);if e!=nil||d.TenantID!=a{t.Fatal("own document missing",e)}
		if _,e=s.GetDocument(ctx,a,db);!errors.Is(e,pgx.ErrNoRows){t.Fatal("foreign document visible",e)}
	})
	t.Run("missing and invalid context deny",func(t *testing.T){
		var n int
		if e:=s.pool.QueryRow(ctx,"SELECT count(*) FROM documents").Scan(&n);e!=nil||n!=0{t.Fatal("unscoped read did not deny",e)}
		tx,e:=s.pool.Begin(ctx);if e!=nil{t.Fatal(e)};defer tx.Rollback(ctx)
		if _,e=tx.Exec(ctx,"SELECT set_config('app.tenant_id','malformed',true)");e!=nil{t.Fatal(e)}
		if e=tx.QueryRow(ctx,"SELECT count(*) FROM documents").Scan(&n);e!=nil||n!=0{t.Fatal("malformed context did not deny",e)}
		if e=tx.Rollback(ctx);e!=nil{t.Fatal(e)}
		if e=s.withTenant(ctx,"invalid",func(pgx.Tx)error{t.Error("invalid callback reached");return nil});!errors.Is(e,ErrTenantContext){t.Fatal("invalid tenant accepted")}
	})
	t.Run("raw joins and single connection reuse",func(t *testing.T){
		var pid int
		for _,tenant:=range []string{a,b,a}{
			e:=s.withTenant(ctx,tenant,func(tx pgx.Tx)error{
				var n,gotPID int;var found string
				if e:=tx.QueryRow(ctx,"SELECT pg_backend_pid(),count(*),min(d.tenant_id::text) FROM documents d JOIN processing_jobs j ON j.document_id=d.id JOIN artifacts ar ON ar.document_id=d.id").Scan(&gotPID,&n,&found);e!=nil{return e}
				if n!=1||found!=tenant||(pid!=0&&gotPID!=pid){t.Fatal("wrong scoped join or connection not reused")}
				pid=gotPID
				return nil
			});if e!=nil{t.Fatal(e)}
			var n int
			if e=s.pool.QueryRow(ctx,"SELECT count(*) FROM documents").Scan(&n);e!=nil||n!=0{t.Fatal("context leaked after commit",e)}
		}
	})
	t.Run("own write and cross tenant denial",func(t *testing.T){
		e:=s.withTenant(ctx,a,func(tx pgx.Tx)error{
			tag,e:=tx.Exec(ctx,"UPDATE documents SET original_filename='renamed.pdf' WHERE id=$1",da);if e!=nil||tag.RowsAffected()!=1{t.Fatal("own update failed",e)}
			tag,e=tx.Exec(ctx,"UPDATE documents SET original_filename='foreign.pdf' WHERE id=$1",db);if e!=nil||tag.RowsAffected()!=0{t.Fatal("cross tenant update succeeded",e)}
			_,e=tx.Exec(ctx,"INSERT INTO documents(id,tenant_id,original_filename,mime_type,sha256,storage_uri) VALUES($1,$2,'own.pdf','application/pdf',$3,'synthetic://own')",extra,a,hash)
			return e
		});if e!=nil{t.Fatal(e)}
		e=s.withTenant(ctx,a,func(tx pgx.Tx)error{
			_,e:=tx.Exec(ctx,"INSERT INTO documents(id,tenant_id,original_filename,mime_type,sha256,storage_uri) VALUES(gen_random_uuid(),$1,'foreign.pdf','application/pdf',$2,'synthetic://foreign')",b,hash);return e
		});requireSQLState(t,e,"42501")
		var n int
		if e=s.pool.QueryRow(ctx,"SELECT count(*) FROM documents").Scan(&n);e!=nil||n!=0{t.Fatal("context leaked after rollback",e)}
	})
	t.Run("restricted operations denied",func(t *testing.T){
		for _,q:=range []string{
			"DELETE FROM documents","TRUNCATE documents","UPDATE documents SET tenant_id=tenant_id",
			"UPDATE documents SET storage_uri='synthetic://changed'","UPDATE processing_jobs SET status='DONE'",
			"SELECT * FROM api_keys","SELECT * FROM iam_users","SELECT * FROM outbox_messages",
			"ALTER TABLE documents DISABLE ROW LEVEL SECURITY","SET ROLE rpd",
		}{
			e:=s.withTenant(ctx,a,func(tx pgx.Tx)error{_,e:=tx.Exec(ctx,q);return e})
			requireSQLState(t,e,"42501")
		}
	})
	t.Run("tenant-consistent parent constraints",func(t *testing.T){
		_,e:=admin.Exec(ctx,"INSERT INTO processing_jobs(tenant_id,document_id,run_id) VALUES($1,$2,gen_random_uuid())",a,db);requireSQLState(t,e,"23503")
		_,e=admin.Exec(ctx,"INSERT INTO artifacts(tenant_id,document_id,artifact_type,storage_uri) VALUES($1,$2,'ORIGINAL','synthetic://invalid')",a,db);requireSQLState(t,e,"23503")
	})
}
