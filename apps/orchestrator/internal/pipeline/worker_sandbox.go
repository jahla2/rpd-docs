package pipeline

import (
 "context"
 "errors"
 "time"
 "github.com/jackc/pgx/v5"
 "github.com/jackc/pgx/v5/pgxpool"
)

// RestrictedWorkerSandbox runs only the claim/retry ledger slice, not OCR.
type RestrictedWorkerSandbox struct{ pool *pgxpool.Pool }
var ErrWorkerClaim=errors.New("worker claim denied")

func NewRestrictedWorkerSandbox(ctx context.Context,dsn string)(*RestrictedWorkerSandbox,error){
 cfg,e:=pgxpool.ParseConfig(dsn)
 if e!=nil||cfg.ConnConfig.Database!="rpd_rls_sandbox"||cfg.ConnConfig.User!="rpd_rls_ocr"{return nil,ErrWorkerClaim}
 cfg.AfterConnect=func(ctx context.Context,c *pgx.Conn)error{
  var safe bool
  e:=c.QueryRow(ctx,`
   SELECT current_database()='rpd_rls_sandbox' AND current_user='rpd_rls_ocr' AND session_user=current_user
    AND NOT rolsuper AND NOT rolbypassrls AND NOT rolcreatedb AND NOT rolcreaterole AND NOT rolreplication AND NOT rolinherit
    AND NOT EXISTS(SELECT 1 FROM pg_auth_members WHERE member=r.oid)
    AND NOT EXISTS(SELECT 1 FROM pg_class WHERE relowner=r.oid)
    AND (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
         WHERE n.nspname='public' AND c.relname IN ('tenants','documents','processing_jobs','outbox_messages','job_steps','job_attempts')
         AND c.relrowsecurity AND c.relforcerowsecurity)=6
    AND NOT has_table_privilege(current_user,'public.matches','UPDATE')
   FROM pg_roles r WHERE rolname=current_user
  `).Scan(&safe)
  if e!=nil||!safe{return ErrWorkerClaim};return nil
 }
 p,e:=pgxpool.NewWithConfig(ctx,cfg);if e!=nil{return nil,ErrWorkerClaim}
 if e=p.Ping(ctx);e!=nil{p.Close();return nil,ErrWorkerClaim};return &RestrictedWorkerSandbox{p},nil
}
func(w *RestrictedWorkerSandbox)Close(){w.pool.Close()}

func(w *RestrictedWorkerSandbox) scoped(ctx context.Context,tenant string,fn func(pgx.Tx)error)error{
 if !deliveryUUID.MatchString(tenant){return ErrWorkerClaim}
 tx,e:=w.pool.Begin(ctx);if e!=nil{return e}
 defer func(){c,cancel:=context.WithTimeout(context.Background(),5*time.Second);defer cancel();_ = tx.Rollback(c)}()
 var empty bool
 if e=tx.QueryRow(ctx,"SELECT COALESCE(current_setting('app.tenant_id',true),'')='' AND current_user=session_user").Scan(&empty);e!=nil||!empty{return ErrWorkerClaim}
 if _,e=tx.Exec(ctx,"SELECT set_config('app.tenant_id',$1,true)",tenant);e!=nil{return e}
 if e=fn(tx);e!=nil{return e};return tx.Commit(ctx)
}

// Claim validates the durable payload in the same tenant transaction. A
// running/completed claim is not stolen; only failed attempts may retry, up to 3.
// Crash recovery/lease fencing requires a separate design before live execution.
func(w *RestrictedWorkerSandbox) Claim(ctx context.Context,subject string,job JobMessage,raw []byte)(int,error){
 var attempt int
 e:=w.scoped(ctx,job.TenantID,func(tx pgx.Tx)error{
  if e:=authorizePreprocessDelivery(ctx,tx,subject,job,raw);e!=nil{return e}
  e:=tx.QueryRow(ctx,`
   INSERT INTO public.job_steps AS s(tenant_id,job_id,run_id,step_name,status,attempt_count,started_at,idempotency_key,updated_at)
   VALUES($1,$2,$3,'PIPELINE','RUNNING',1,now(),$4,now())
   ON CONFLICT(job_id,step_name) DO UPDATE SET status='RUNNING',attempt_count=s.attempt_count+1,
    started_at=now(),completed_at=NULL,last_error=NULL,updated_at=now()
   WHERE s.tenant_id=EXCLUDED.tenant_id AND s.run_id=EXCLUDED.run_id AND s.status='FAILED' AND s.attempt_count<3
   RETURNING attempt_count
  `,job.TenantID,job.JobID,job.RunID,job.JobID+":PIPELINE").Scan(&attempt)
  if errors.Is(e,pgx.ErrNoRows){return ErrWorkerClaim};if e!=nil{return e}
  _,e=tx.Exec(ctx,`INSERT INTO public.job_attempts(tenant_id,job_id,run_id,step_name,attempt_number,status,started_at)
    VALUES($1,$2,$3,'PIPELINE',$4,'RUNNING',now())`,job.TenantID,job.JobID,job.RunID,attempt)
  return e
 })
 if e!=nil{return 0,e};return attempt,nil
}

// Fail records only the current authorized running attempt; stale attempts
// cannot modify a newer claim. No raw failure payload is persisted.
func(w *RestrictedWorkerSandbox) Fail(ctx context.Context,subject string,job JobMessage,raw []byte,attempt int)error{
 if attempt<1||attempt>3{return ErrWorkerClaim}
 return w.scoped(ctx,job.TenantID,func(tx pgx.Tx)error{
  if e:=authorizePreprocessDelivery(ctx,tx,subject,job,raw);e!=nil{return e}
  tag,e:=tx.Exec(ctx,`UPDATE public.job_steps SET status='FAILED',completed_at=now(),last_error='synthetic worker failure',updated_at=now()
   WHERE tenant_id=$1 AND job_id=$2 AND run_id=$3 AND step_name='PIPELINE' AND status='RUNNING' AND attempt_count=$4`,job.TenantID,job.JobID,job.RunID,attempt)
  if e!=nil{return e};if tag.RowsAffected()!=1{return ErrWorkerClaim}
  tag,e=tx.Exec(ctx,`UPDATE public.job_attempts SET status='FAILED',completed_at=now(),last_error='synthetic worker failure'
   WHERE tenant_id=$1 AND job_id=$2 AND run_id=$3 AND step_name='PIPELINE' AND attempt_number=$4 AND status='RUNNING'`,job.TenantID,job.JobID,job.RunID,attempt)
  if e!=nil{return e};if tag.RowsAffected()!=1{return ErrWorkerClaim};return nil
 })
}
