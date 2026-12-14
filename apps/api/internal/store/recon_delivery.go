package store

import (
 "context"
 "errors"
 "regexp"
)
var ErrReconciliationDelivery=errors.New("unauthorized reconciliation delivery")
var reconDeliveryUUID=regexp.MustCompile("^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")

// AuthorizeReconciliationDelivery checks durable outbox and authoritative run.
// Existing worker pool remains privileged; this is an additional gate.
func(s *Store) AuthorizeReconciliationDelivery(ctx context.Context,subject,tenant,run string,raw []byte)error{
 return authorizeReconciliationDelivery(ctx,s.pool,subject,tenant,run,raw)
}
func authorizeReconciliationDelivery(ctx context.Context,q iamQuerier,subject,tenant,run string,raw []byte)error{
 if subject!="reconciliation.run"||!reconDeliveryUUID.MatchString(tenant)||!reconDeliveryUUID.MatchString(run)||len(raw)==0||len(raw)>1<<20{return ErrReconciliationDelivery}
 var allowed bool
 e:=q.QueryRow(ctx,`
  SELECT EXISTS(SELECT 1 FROM public.reconciliation_runs r
   JOIN public.tenants t ON t.id=r.tenant_id AND t.status='ACTIVE'
   JOIN public.outbox_messages o ON o.tenant_id=r.tenant_id AND o.subject='reconciliation.run' AND o.message_key=$3
   WHERE r.tenant_id=$1 AND r.id=$2 AND o.payload_json=$4::jsonb)
 `,tenant,run,"reconciliation:"+run,string(raw)).Scan(&allowed)
 if e!=nil{return e};if !allowed{return ErrReconciliationDelivery};return nil
}
