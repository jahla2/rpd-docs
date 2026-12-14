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
 "github.com/jackc/pgx/v5/pgconn"
)

func TestRestrictedWorkerSandbox(t *testing.T){
 dsn,owner:=os.Getenv("RPD_RLS_TEST_OCR_URL"),os.Getenv("RPD_RLS_TEST_OWNER_URL")
 if dsn==""||owner==""{t.Skip("isolated worker database required")}
 ctx,cancel:=context.WithTimeout(context.Background(),40*time.Second);defer cancel()
 cfg,e:=pgx.ParseConfig(owner);if e!=nil||cfg.Database!="rpd_rls_sandbox"{t.Fatal("invalid sandbox")}
 c,e:=pgx.ConnectConfig(ctx,cfg);if e!=nil{t.Fatal(e)};defer c.Close(ctx)
 w,e:=NewRestrictedWorkerSandbox(ctx,dsn);if e!=nil{t.Fatal(e)};defer w.Close()
 if _,e=NewRestrictedWorkerSandbox(ctx,owner);e==nil{t.Fatal("owner login accepted")}
 id:=func()string{t.Helper();var v string;if e:=c.QueryRow(ctx,"SELECT gen_random_uuid()::text").Scan(&v);e!=nil{t.Fatal(e)};return v}
 exec:=func(q string,args ...any){t.Helper();if _,e:=c.Exec(ctx,q,args...);e!=nil{t.Fatal(e)}}
 jobs:=[]JobMessage{}
 for i:=0;i<2;i++{
  a,d,j,r:=id(),id(),id(),id()
  exec("INSERT INTO tenants(id,name) VALUES($1,'Synthetic worker')",a)
  exec("INSERT INTO documents(id,tenant_id,original_filename,mime_type,sha256,storage_uri) VALUES($1,$2,'test.pdf','application/pdf',$3,'synthetic://file')",d,a,strings.Repeat("a",64))
  exec("INSERT INTO processing_jobs(id,tenant_id,document_id,run_id) VALUES($1,$2,$3,$4)",j,a,d,r)
  job:=JobMessage{SchemaVersion:"1.0",JobID:j,TenantID:a,DocumentID:d,RunID:r,Step:"PREPROCESS",InputArtifact:"synthetic://file"}
  raw,_:=json.Marshal(job)
  exec("INSERT INTO outbox_messages(tenant_id,subject,message_key,payload_json) VALUES($1,'document.preprocess',$2,$3::jsonb)",a,j+":"+r+":PREPROCESS",string(raw))
  jobs=append(jobs,job)
 }
 a,b:=jobs[0],jobs[1];rawA,_:=json.Marshal(a);rawB,_:=json.Marshal(b)
 forged:=a;forged.TenantID=b.TenantID;fake,_:=json.Marshal(forged)
 if _,e=w.Claim(ctx,"document.preprocess",forged,fake);!errors.Is(e,ErrUnauthorizedDelivery){t.Fatal("foreign job claim not denied",e)}
 if _,e=w.Claim(ctx,"document.preprocess",a,rawB);!errors.Is(e,ErrUnauthorizedDelivery){t.Fatal("foreign payload not denied",e)}
 if n,e:=w.Claim(ctx,"document.preprocess",a,rawA);e!=nil||n!=1{t.Fatal("first claim failed",e)}
 if _,e=w.Claim(ctx,"document.preprocess",a,rawA);!errors.Is(e,ErrWorkerClaim){t.Fatal("duplicate claim accepted",e)}
 if n,e:=w.Claim(ctx,"document.preprocess",b,rawB);e!=nil||n!=1{t.Fatal("other tenant own claim failed",e)}
 if e=w.Fail(ctx,"document.preprocess",a,rawA,1);e!=nil{t.Fatal(e)}
 for n:=2;n<=3;n++{
  if got,e:=w.Claim(ctx,"document.preprocess",a,rawA);e!=nil||got!=n{t.Fatal("retry claim failed",e)}
  if e=w.Fail(ctx,"document.preprocess",a,rawA,n-1);!errors.Is(e,ErrWorkerClaim){t.Fatal("stale attempt accepted",e)}
  if e=w.Fail(ctx,"document.preprocess",a,rawA,n);e!=nil{t.Fatal(e)}
 }
 if _,e=w.Claim(ctx,"document.preprocess",a,rawA);!errors.Is(e,ErrWorkerClaim){t.Fatal("retry limit bypass",e)}
 var count int
 if e=w.pool.QueryRow(ctx,"SELECT count(*) FROM public.job_steps").Scan(&count);e!=nil||count!=0{t.Fatal("tenant context leaked",e)}
 if e=w.scoped(ctx,a.TenantID,func(tx pgx.Tx)error{
  var count int
  if e:=tx.QueryRow(ctx,"SELECT count(*) FROM public.job_steps").Scan(&count);e!=nil{return e};if count!=1{t.Fatal("foreign steps visible")}
  return nil
 });e!=nil{t.Fatal(e)}
 for _,q:=range []string{"SELECT * FROM public.api_keys","SELECT * FROM public.artifacts","UPDATE public.matches SET status='APPROVED'","UPDATE public.processing_jobs SET status='COMPLETED'","DELETE FROM public.job_steps","SET ROLE rpd"}{
  e=w.scoped(ctx,a.TenantID,func(tx pgx.Tx)error{_,e:=tx.Exec(ctx,q);return e})
  var p *pgconn.PgError;if !errors.As(e,&p)||p.Code!="42501"{t.Fatal("expected privilege denial",q,e)}
 }
}
