package store

import(
 "context"
 "encoding/json"
 "errors"
 "os"
 "testing"
 "time"
 "github.com/jackc/pgx/v5"
 "github.com/jackc/pgx/v5/pgconn"
)
func TestRestrictedReconDelivery(t *testing.T){
 dsn,owner:=os.Getenv("RPD_RLS_TEST_RECON_URL"),os.Getenv("RPD_RLS_TEST_OWNER_URL")
 if dsn==""||owner==""{t.Skip("isolated reconciliation database required")}
 ctx,cancel:=context.WithTimeout(context.Background(),30*time.Second);defer cancel()
 cfg,e:=pgx.ParseConfig(owner);if e!=nil||cfg.Database!="rpd_rls_sandbox"{t.Fatal("invalid sandbox")}
 c,e:=pgx.ConnectConfig(ctx,cfg);if e!=nil{t.Fatal(e)};defer c.Close(ctx)
 id:=func(q string,args ...any)string{t.Helper();var v string;if e:=c.QueryRow(ctx,q,args...).Scan(&v);e!=nil{t.Fatal(e)};return v}
 a:=id("INSERT INTO tenants(name) VALUES('Synthetic recon A') RETURNING id::text")
 b:=id("INSERT INTO tenants(name) VALUES('Synthetic recon B') RETURNING id::text")
 dataset:=id("INSERT INTO erp_datasets(tenant_id,name,source_type) VALUES($1,'Synthetic dataset','CSV') RETURNING id::text",a)
 r:=id("INSERT INTO reconciliation_runs(tenant_id,name,source_dataset,target_dataset_id,rule_set_version) VALUES($1,'Synthetic run','documents',$2,'synthetic-v1') RETURNING id::text",a,dataset)
 raw,_:=json.Marshal(map[string]string{"schema_version":"1.0","tenant_id":a,"run_id":r})
 if _,e=c.Exec(ctx,"INSERT INTO outbox_messages(tenant_id,subject,message_key,payload_json) VALUES($1,'reconciliation.run',$2,$3::jsonb)",a,"reconciliation:"+r,string(raw));e!=nil{t.Fatal(e)}
 rc,e:=pgx.Connect(ctx,dsn);if e!=nil{t.Fatal(e)};defer rc.Close(ctx)
 var safe bool
 if e=rc.QueryRow(ctx,"SELECT current_user='rpd_rls_recon' AND NOT rolsuper AND NOT rolbypassrls AND NOT rolcreaterole AND NOT rolcreatedb AND NOT rolreplication AND NOT rolinherit FROM pg_roles WHERE rolname=current_user").Scan(&safe);e!=nil||!safe{t.Fatal("unexpected role")}
 for _,tenant:=range []string{a,b}{
  tx,e:=rc.Begin(ctx);if e!=nil{t.Fatal(e)}
  if _,e=tx.Exec(ctx,"SELECT set_config('app.tenant_id',$1,true)",tenant);e!=nil{t.Fatal(e)}
  e=authorizeReconciliationDelivery(ctx,tx,"reconciliation.run",tenant,r,raw)
  if tenant==a&&e!=nil{t.Fatal("own delivery denied",e)}
  if tenant==b&&!errors.Is(e,ErrReconciliationDelivery){t.Fatal("foreign delivery accepted",e)}
  if e=tx.Rollback(ctx);e!=nil{t.Fatal(e)}
 }
 for _,q:=range []string{"UPDATE public.reconciliation_runs SET status='COMPLETED'","SELECT * FROM public.documents","SELECT * FROM public.api_keys","UPDATE public.matches SET status='APPROVED'","SET ROLE rpd_rls_ocr"}{
  _,e=rc.Exec(ctx,q);var pe *pgconn.PgError;if !errors.As(e,&pe)||pe.Code!="42501"{t.Fatal("expected privilege denial",q,e)}
 }
}
