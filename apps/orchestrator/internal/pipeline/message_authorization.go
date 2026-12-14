package pipeline

import(
    "context"
    "errors"
    "regexp"
    "github.com/jackc/pgx/v5"
)
var ErrUnauthorizedDelivery=errors.New("unauthorized preprocess delivery")
var deliveryUUID=regexp.MustCompile("^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")
type deliveryQuerier interface{QueryRow(context.Context,string,...any)pgx.Row}

// Require an exact durable outbox payload and a consistent job/document/run.
// This is defense in depth, not NATS service authentication or worker RLS.
func authorizePreprocessDelivery(ctx context.Context,q deliveryQuerier,subject string,job JobMessage,raw []byte)error{
    if subject!="document.preprocess"||job.SchemaVersion!="1.0"||job.Step!="PREPROCESS"||
      !deliveryUUID.MatchString(job.TenantID)||!deliveryUUID.MatchString(job.DocumentID)||
      !deliveryUUID.MatchString(job.JobID)||!deliveryUUID.MatchString(job.RunID)||
      job.InputArtifact==""||len(raw)==0||len(raw)>1<<20{return ErrUnauthorizedDelivery}
    var allowed bool
    err:=q.QueryRow(ctx,`
      SELECT EXISTS(
        SELECT 1 FROM public.processing_jobs j
        JOIN public.documents d ON d.id=j.document_id AND d.tenant_id=j.tenant_id
        JOIN public.tenants t ON t.id=j.tenant_id AND t.status='ACTIVE'
        JOIN public.outbox_messages o ON o.tenant_id=j.tenant_id
          AND o.subject='document.preprocess' AND o.message_key=$5
        WHERE j.tenant_id=$1 AND j.document_id=$2 AND j.id=$3 AND j.run_id=$4
          AND o.payload_json=$6::jsonb
      )
    `,job.TenantID,job.DocumentID,job.JobID,job.RunID,job.JobID+":"+job.RunID+":PREPROCESS",string(raw)).Scan(&allowed)
    if err!=nil{return err}
    if !allowed{return ErrUnauthorizedDelivery}
    return nil
}
func(w *Worker)AuthorizePreprocessDelivery(ctx context.Context,subject string,job JobMessage,raw []byte)error{
    return authorizePreprocessDelivery(ctx,w.DB,subject,job,raw)
}
