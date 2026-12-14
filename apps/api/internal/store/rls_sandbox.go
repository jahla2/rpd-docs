package store

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// RLSSandbox is deliberately not used by existing API or workers.
// Only trusted server code may supply a verified tenant, never arbitrary SQL.
type RLSSandbox struct { pool *pgxpool.Pool }
var ErrTenantContext = errors.New("tenant context unavailable")

func NewRLSSandbox(ctx context.Context, dsn string)(*RLSSandbox,error){
	cfg,err:=pgxpool.ParseConfig(dsn)
	if err!=nil||cfg.ConnConfig.Database!="rpd_rls_sandbox"||cfg.ConnConfig.User!="rpd_rls_runtime"{
		return nil,ErrTenantContext
	}
	cfg.AfterConnect=func(ctx context.Context,c *pgx.Conn)error{
		var safe bool
		err:=c.QueryRow(ctx,`
			SELECT current_database()='rpd_rls_sandbox'
				AND current_user='rpd_rls_runtime' AND current_user=session_user
				AND NOT rolsuper AND NOT rolbypassrls AND NOT rolcreatedb
				AND NOT rolcreaterole AND NOT rolreplication AND NOT rolinherit
				AND NOT EXISTS (SELECT 1 FROM pg_auth_members WHERE member=r.oid)
				AND NOT EXISTS (SELECT 1 FROM pg_class WHERE relowner=r.oid)
				AND (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
					WHERE n.nspname='public' AND c.relname IN ('documents','processing_jobs','artifacts')
						AND c.relrowsecurity AND c.relforcerowsecurity)=3
			FROM pg_roles r WHERE rolname=current_user
		`).Scan(&safe)
		if err!=nil||!safe{return ErrTenantContext}
		return nil
	}
	pool,err:=pgxpool.NewWithConfig(ctx,cfg);if err!=nil{return nil,ErrTenantContext}
	if err=pool.Ping(ctx);err!=nil{pool.Close();return nil,ErrTenantContext}
	return &RLSSandbox{pool:pool},nil
}
func(s *RLSSandbox) Close(){s.pool.Close()}

func validTenantUUID(s string)bool{
	if len(s)!=36||s=="00000000-0000-0000-0000-000000000000"{return false}
	for i,c:=range s{
		if i==8||i==13||i==18||i==23{if c!='-'{return false};continue}
		if !(c>='0'&&c<='9'||c>='a'&&c<='f'){return false}
	}
	return true
}

// Reject ambient session context and use one transaction/connection.
func(s *RLSSandbox) withTenant(ctx context.Context, tenant string, fn func(pgx.Tx)error)error{
	if !validTenantUUID(tenant)||fn==nil{return ErrTenantContext}
	tx,err:=s.pool.Begin(ctx);if err!=nil{return err}
	defer func(){cleanup,cancel:=context.WithTimeout(context.Background(),5*time.Second);defer cancel();_ = tx.Rollback(cleanup)}()
	var empty bool
	if err=tx.QueryRow(ctx,"SELECT COALESCE(current_setting('app.tenant_id',true),'')='' AND current_user=session_user").Scan(&empty);err!=nil||!empty{return ErrTenantContext}
	var installed string
	if err=tx.QueryRow(ctx,"SELECT set_config('app.tenant_id',$1,true)",tenant).Scan(&installed);err!=nil||installed!=tenant{return ErrTenantContext}
	if err=fn(tx);err!=nil{return err}
	return tx.Commit(ctx)
}

// Retain application-level filtering using the same queries as the legacy API.
func(s *RLSSandbox) GetDocument(ctx context.Context,tenant,id string)(Document,error){
    var d Document
    err:=s.withTenant(ctx,tenant,func(tx pgx.Tx)error{
        var err error;d,err=getDocumentRow(ctx,tx,tenant,id);return err
    })
    return d,err
}
func(s *RLSSandbox) GetJob(ctx context.Context,tenant,id string)(Job,error){
    var j Job
    err:=s.withTenant(ctx,tenant,func(tx pgx.Tx)error{
        var err error;j,err=getJobRow(ctx,tx,tenant,id);return err
    })
    return j,err
}
