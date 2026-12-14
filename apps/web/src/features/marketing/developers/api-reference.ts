// Source-audited route inventory; CI compares it with the Go router.
export const apiGroups=[
 {label:'Health',routes:['GET /health/live','GET /health/ready']},
 {label:'Documents and jobs',routes:['POST /api/v1/documents','GET /api/v1/documents/{id}','GET /api/v1/documents/{id}/result','GET /api/v1/documents/{id}/artifacts','POST /api/v1/documents/{id}/reprocess','GET /api/v1/jobs/{id}','GET /api/v1/jobs/{id}/steps','GET /api/v1/jobs/{id}/pages','GET /api/v1/jobs/{id}/events']},
 {label:'Configuration',routes:['GET /api/v1/document-types','POST /api/v1/document-types','GET /api/v1/document-types/{id}','PUT /api/v1/document-types/{id}','GET /api/v1/field-definitions','POST /api/v1/field-definitions','PUT /api/v1/field-definitions/{id}','DELETE /api/v1/field-definitions/{id}','POST /api/v1/mapping-templates/preview','GET /api/v1/mapping-templates','POST /api/v1/mapping-templates','GET /api/v1/mapping-templates/{id}','POST /api/v1/mapping-templates/{id}/preview','POST /api/v1/mapping-templates/{id}/versions','POST /api/v1/mapping-templates/{id}/activate','GET /api/v1/suppliers','POST /api/v1/suppliers','POST /api/v1/suppliers/{id}/aliases','GET /api/v1/output-profiles','POST /api/v1/output-profiles','GET /api/v1/output-profiles/{id}']},
 {label:'ERP and reconciliation',routes:['POST /api/v1/datasets','GET /api/v1/datasets/{id}','POST /api/v1/datasets/{id}/import','GET /api/v1/datasets/{id}/records','GET /api/v1/datasets/{id}/imports','POST /api/v1/reconciliation-runs','GET /api/v1/reconciliation-runs/{id}','POST /api/v1/reconciliation-runs/{id}/cancel','GET /api/v1/reconciliation-runs/{id}/events','GET /api/v1/reconciliation-runs/{id}/matches','GET /api/v1/reconciliation-runs/{id}/exceptions','POST /api/v1/reconciliation-runs/{id}/matches/{matchId}/approve','POST /api/v1/reconciliation-runs/{id}/matches/{matchId}/reject','POST /api/v1/reconciliation-runs/{id}/export']},
 {label:'Review and artifacts',routes:['GET /api/v1/review-tasks','GET /api/v1/review-tasks/{id}','POST /api/v1/review-tasks/{id}/resolve','POST /api/v1/documents/{id}/corrections','GET /api/v1/exports/{id}','GET /api/v1/exports/{id}/download','GET /api/v1/artifacts/{id}/access','GET /api/v1/artifacts/{id}/content']},
 {label:'Administration',routes:['GET /api/v1/admin/api-keys','POST /api/v1/admin/api-keys','POST /api/v1/admin/api-keys/{id}/revoke']}
] as const;
export const endpoints=apiGroups.flatMap(group=>Array.from(group.routes));
export function permissionFor(route:string){
 const [method,path]=route.split(' ');
 const read=method==='GET';
 if(path.startsWith('/health/'))return 'Public health check';
 if(path.startsWith('/api/v1/admin/'))return 'admin:keys';
 if(path.startsWith('/api/v1/review-tasks'))return read?'document:read':'review:write';
 if(path.includes('/corrections')||(path.includes('/matches/')&&(path.endsWith('/approve')||path.endsWith('/reject'))))return 'review:write';
 if(path.startsWith('/api/v1/reconciliation-runs'))return read?'reconciliation:read':'reconciliation:write';
 if(path.startsWith('/api/v1/exports'))return 'reconciliation:read';
 if(path.startsWith('/api/v1/artifacts'))return 'document:read';
 if(['/api/v1/output-profiles','/api/v1/document-types','/api/v1/field-definitions','/api/v1/datasets','/api/v1/mapping-templates','/api/v1/suppliers'].some(prefix=>path.startsWith(prefix)))return read?'config:read':'config:write';
 if(path.startsWith('/api/v1/documents')||path.startsWith('/api/v1/jobs'))return read?'document:read':'document:write';
 return 'Verify permission';
}
const auth='-H "Authorization: Bearer $RPD_API_KEY"';
const base='http://localhost:8080';
export const examples=[
 {id:'upload',label:'Upload',route:'POST /api/v1/documents',description:'Multipart file field is required. Optional document_type and active mapping_template_id are supported. The request body limit is 50 MiB, including multipart overhead.',request:'curl -X POST '+auth+' -F "file=@sample-invoice.pdf" -F "document_type=invoice" '+base+'/api/v1/documents',response:JSON.stringify({document_id:'<document UUID>',job_id:'<job UUID>',run_id:'<run UUID>',status:'QUEUED',sha256:'<SHA-256 hex>',possible_duplicate:false,duplicate_document_ids:[]},null,2),status:'202 Accepted'},
 {id:'job',label:'Job status',route:'GET /api/v1/jobs/{id}',description:'Use the job_id from upload as JOB_ID. The response is a processing job record, not extracted business data.',request:'curl '+auth+' "'+base+'/api/v1/jobs/$JOB_ID"',response:JSON.stringify({id:'<job UUID>',tenant_id:'<tenant UUID>',document_id:'<document UUID>',run_id:'<run UUID>',status:'QUEUED',created_at:'2026-12-03T00:00:00Z'},null,2),status:'200 OK'},
 {id:'events',label:'SSE events',route:'GET /api/v1/jobs/{id}/events',description:'Use an authenticated streaming client. Resume with Last-Event-ID or ?after=; the stream emits named events with IDs and JSON payloads. Heartbeat and stream-complete are comments.',request:'curl -N '+auth+' -H "Last-Event-ID: 0" "'+base+'/api/v1/jobs/$JOB_ID/events"',response:'id: 1\nevent: document.received\ndata: {"id":1,"event_type":"document.received","status":"QUEUED","progress":0,"data":{},"created_at":"2026-12-03T00:00:00Z"}\n',status:'200 text/event-stream'},
 {id:'result',label:'Result',route:'GET /api/v1/documents/{id}/result',description:'Use the document_id from upload as DOCUMENT_ID. A successful response contains the stored canonical JSON and X-Artifact-ID header. If no canonical result exists, the handler returns RESULT_NOT_READY.',request:'curl '+auth+' "'+base+'/api/v1/documents/$DOCUMENT_ID/result"',response:JSON.stringify({error:{code:'RESULT_NOT_READY',message:'canonical result is not available'}},null,2),status:'404 example'}
] as const;
