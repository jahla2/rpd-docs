package pipeline
import(
    "context"
    "encoding/json"
    "errors"
    "os"
    "strings"
    "testing"
    "time"
    "github.com/jackc/pgx/v5"
)
func TestPreprocessDeliveryAuthorization(t *testing.T){
    dsn:=os.Getenv("RPD_RLS_TEST_OWNER_URL");if dsn==""{t.Skip("disposable database required")}
    ctx,cancel:=context.WithTimeout(context.Background(),30*time.Second);defer cancel()
    cfg,e:=pgx.ParseConfig(dsn);if e!=nil||cfg.Database!="rpd_rls_sandbox"{t.Fatal("invalid sandbox")}
    c,e:=pgx.ConnectConfig(ctx,cfg);if e!=nil{t.Fatal(e)};defer c.Close(ctx)
    tx,e:=c.Begin(ctx);if e!=nil{t.Fatal(e)};defer tx.Rollback(ctx)
    id:=func()string{t.Helper();var v string;if e:=tx.QueryRow(ctx,"SELECT gen_random_uuid()::text").Scan(&v);e!=nil{t.Fatal(e)};return v}
    a,b,d,j,r:=id(),id(),id(),id(),id()
    exec:=func(q string,args ...any){t.Helper();if _,e:=tx.Exec(ctx,q,args...);e!=nil{t.Fatal(e)}}
    exec("INSERT INTO tenants(id,name) VALUES($1,'Synthetic A'),($2,'Synthetic B')",a,b)
    exec("INSERT INTO documents(id,tenant_id,original_filename,mime_type,sha256,storage_uri) VALUES($1,$2,'sample.pdf','application/pdf',$3,'synthetic://sample')",d,a,strings.Repeat("a",64))
    exec("INSERT INTO processing_jobs(id,tenant_id,document_id,run_id) VALUES($1,$2,$3,$4)",j,a,d,r)
    job:=JobMessage{SchemaVersion:"1.0",JobID:j,TenantID:a,DocumentID:d,RunID:r,Step:"PREPROCESS",InputArtifact:"synthetic://sample"}
    raw,_:=json.Marshal(job)
    check:=func(subject string,m JobMessage,allow bool){t.Helper();body,_:=json.Marshal(m);e:=authorizePreprocessDelivery(ctx,tx,subject,m,body);if allow&&e!=nil{t.Fatal(e)};if !allow&&!errors.Is(e,ErrUnauthorizedDelivery){t.Fatal("unexpected authorization decision",e)}}
    check("document.preprocess",job,false)
    exec("INSERT INTO outbox_messages(tenant_id,subject,message_key,payload_json) VALUES($1,'document.preprocess',$2,$3::jsonb)",a,j+":"+r+":PREPROCESS",string(raw))
    check("document.preprocess",job,true)
    check("reconciliation.run",job,false)
    changed:=job;changed.TenantID=b;check("document.preprocess",changed,false)
    changed=job;changed.DocumentID=id();check("document.preprocess",changed,false)
    changed=job;changed.RunID=id();check("document.preprocess",changed,false)
    changed=job;changed.InputArtifact="synthetic://foreign";check("document.preprocess",changed,false)
    changed=job;changed.Options=map[string]any{"source_uri":"synthetic://foreign"};check("document.preprocess",changed,false)
    exec("UPDATE tenants SET status='SUSPENDED' WHERE id=$1",a)
    check("document.preprocess",job,false)
}
