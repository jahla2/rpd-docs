package store

import (
    "context"
    "github.com/jackc/pgx/v5"
    "github.com/jackc/pgx/v5/pgxpool"
)

// SandboxKeyLookup is a separate bootstrap connection, not a tenant data pool.
type SandboxKeyLookup struct{pool *pgxpool.Pool}
func NewSandboxKeyLookup(ctx context.Context,dsn string)(*SandboxKeyLookup,error){
    cfg,err:=pgxpool.ParseConfig(dsn)
    if err!=nil||cfg.ConnConfig.Database!="rpd_rls_sandbox"||cfg.ConnConfig.User!="rpd_rls_lookup"{return nil,ErrTenantContext}
    cfg.AfterConnect=func(ctx context.Context,c *pgx.Conn)error{
        var safe bool
        err:=c.QueryRow(ctx,`
          SELECT current_user='rpd_rls_lookup' AND session_user=current_user
            AND NOT rolsuper AND NOT rolbypassrls AND NOT rolcreatedb AND NOT rolcreaterole
            AND NOT rolreplication AND NOT rolinherit
            AND NOT EXISTS(SELECT 1 FROM pg_auth_members WHERE member=r.oid)
            AND NOT EXISTS(SELECT 1 FROM pg_class WHERE relowner=r.oid)
            AND has_function_privilege(current_user,'rpd_security.lookup_active_key(text)','EXECUTE')
            AND NOT has_any_column_privilege(current_user,(SELECT c.oid FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname='api_keys'),'SELECT')
            AND NOT has_table_privilege(current_user,(SELECT c.oid FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname='documents'),'SELECT')
          FROM pg_roles r WHERE rolname=current_user
        `).Scan(&safe)
        if err!=nil||!safe{return ErrTenantContext};return nil
    }
    pool,err:=pgxpool.NewWithConfig(ctx,cfg);if err!=nil{return nil,ErrTenantContext}
    if err=pool.Ping(ctx);err!=nil{pool.Close();return nil,ErrTenantContext}
    return &SandboxKeyLookup{pool},nil
}
func(s *SandboxKeyLookup)Close(){s.pool.Close()}
func(s *SandboxKeyLookup)GetAPIKeyAuthByPrefix(ctx context.Context,prefix string)(APIKeyAuth,error){
    var k APIKeyAuth
    err:=s.pool.QueryRow(ctx,"SELECT * FROM rpd_security.lookup_active_key($1)",prefix).Scan(
        &k.ID,&k.TenantID,&k.Name,&k.KeyPrefix,&k.SecretHash,&k.Role,&k.Status,&k.ExpiresAt,&k.Permissions)
    return k,err
}
// Deliberately no usage mutation in read-only sandbox. Audited touch is a later slice.
func(s *SandboxKeyLookup)TouchAPIKey(context.Context,string){}
