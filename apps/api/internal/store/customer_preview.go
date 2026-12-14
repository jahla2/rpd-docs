package store

import (
 "context"
 "encoding/json"
 "errors"
 "github.com/jackc/pgx/v5"
)

var ErrCustomerPreviewDenied=errors.New("customer preview access denied")

// One SQL statement checks membership and reads RLS-scoped data in the same
// snapshot. Only allowlisted metadata is projected; no physical storage paths.
func(s *RLSSandbox) CustomerPreview(ctx context.Context,issuer,subject,tenant string)(json.RawMessage,error){
 if issuer!="http://127.0.0.1:8180/realms/rpd-customers"||subject==""||len(subject)>512||!validTenantUUID(tenant){return nil,ErrCustomerPreviewDenied}
 var result []byte
 err:=s.withTenant(ctx,tenant,func(tx pgx.Tx)error{
  return tx.QueryRow(ctx,`
   SELECT CASE WHEN rpd_security.customer_can_view($1,$2) THEN
     (SELECT COALESCE(jsonb_agg(row_data ORDER BY created_at DESC,id),'[]'::jsonb)
      FROM (SELECT d.created_at,d.id,jsonb_build_object(
       'id',d.id,'filename',d.original_filename,'status',d.status,'document_type',d.document_type,
       'job_id',j.id,'job_status',j.status) AS row_data
       FROM public.documents d
       LEFT JOIN LATERAL (SELECT id,status FROM public.processing_jobs j
          WHERE j.tenant_id=d.tenant_id AND j.document_id=d.id ORDER BY j.created_at DESC,j.id LIMIT 1) j ON true
       WHERE d.tenant_id=$3 ORDER BY d.created_at DESC,d.id LIMIT 50) records)
    ELSE NULL::jsonb END
  `,issuer,subject,tenant).Scan(&result)
 })
 if err!=nil{return nil,err};if result==nil{return nil,ErrCustomerPreviewDenied}
 return json.RawMessage(result),nil
}
