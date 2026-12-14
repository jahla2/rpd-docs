# Current machine API route permissions — IAM-04 maintenance slice

Source baseline 50b7e1f9. 57 explicit route registrations; current machine API-key roles preserved. Human identity and new permission grants not activated. GET also authorizes HEAD. Unknown methods/routes, noncanonical paths and missing policies deny in authenticated mode. Local disabled-auth mode is restricted by startup policy. No platform or customer live login.

| Method and route | Required permission | Handler |
|---|---|---|
| `GET /health/live` | `public:health` | `live` |
| `GET /health/ready` | `public:health` | `ready` |
| `POST /api/v1/documents` | `document:write` | `upload` |
| `GET /api/v1/documents/{id}` | `document:read` | `getDocument` |
| `GET /api/v1/documents/{id}/result` | `document:read` | `getDocumentResult` |
| `GET /api/v1/documents/{id}/artifacts` | `document:read` | `getDocumentArtifacts` |
| `POST /api/v1/documents/{id}/reprocess` | `document:write` | `reprocessDocument` |
| `GET /api/v1/jobs/{id}` | `document:read` | `getJob` |
| `GET /api/v1/jobs/{id}/steps` | `document:read` | `getJobSteps` |
| `GET /api/v1/jobs/{id}/pages` | `document:read` | `listJobPages` |
| `GET /api/v1/jobs/{id}/events` | `document:read` | `streamJobEvents` |
| `GET /api/v1/document-types` | `config:read` | `listDocumentTypes` |
| `POST /api/v1/document-types` | `config:write` | `createDocumentType` |
| `GET /api/v1/document-types/{id}` | `config:read` | `getDocumentType` |
| `PUT /api/v1/document-types/{id}` | `config:write` | `updateDocumentType` |
| `GET /api/v1/field-definitions` | `config:read` | `listFieldDefinitions` |
| `POST /api/v1/field-definitions` | `config:write` | `createFieldDefinition` |
| `PUT /api/v1/field-definitions/{id}` | `config:write` | `updateFieldDefinition` |
| `DELETE /api/v1/field-definitions/{id}` | `config:write` | `deleteFieldDefinition` |
| `POST /api/v1/mapping-templates/preview` | `config:write` | `previewMapping` |
| `GET /api/v1/mapping-templates` | `config:read` | `listMappingTemplates` |
| `POST /api/v1/mapping-templates` | `config:write` | `createMappingTemplate` |
| `GET /api/v1/mapping-templates/{id}` | `config:read` | `getMappingTemplate` |
| `POST /api/v1/mapping-templates/{id}/preview` | `config:write` | `previewMappingTemplate` |
| `POST /api/v1/mapping-templates/{id}/versions` | `config:write` | `createMappingTemplateVersion` |
| `POST /api/v1/mapping-templates/{id}/activate` | `config:write` | `activateMappingTemplate` |
| `POST /api/v1/datasets` | `config:write` | `createDataset` |
| `GET /api/v1/datasets/{id}` | `config:read` | `getDataset` |
| `POST /api/v1/datasets/{id}/import` | `config:write` | `importDataset` |
| `GET /api/v1/datasets/{id}/records` | `config:read` | `listDatasetRecords` |
| `GET /api/v1/datasets/{id}/imports` | `config:read` | `listDatasetImports` |
| `POST /api/v1/reconciliation-runs` | `reconciliation:write` | `createReconciliationRun` |
| `GET /api/v1/reconciliation-runs/{id}` | `reconciliation:read` | `getReconciliationRun` |
| `POST /api/v1/reconciliation-runs/{id}/cancel` | `reconciliation:write` | `cancelReconciliationRun` |
| `GET /api/v1/reconciliation-runs/{id}/events` | `reconciliation:read` | `streamReconciliationEvents` |
| `GET /api/v1/reconciliation-runs/{id}/matches` | `reconciliation:read` | `listReconciliationMatches` |
| `GET /api/v1/reconciliation-runs/{id}/exceptions` | `reconciliation:read` | `listReconciliationExceptions` |
| `POST /api/v1/reconciliation-runs/{id}/matches/{matchId}/approve` | `review:write` | `approveMatch` |
| `POST /api/v1/reconciliation-runs/{id}/matches/{matchId}/reject` | `review:write` | `rejectMatch` |
| `POST /api/v1/reconciliation-runs/{id}/export` | `reconciliation:write` | `exportReconciliationRun` |
| `GET /api/v1/review-tasks` | `document:read` | `listReviewTasks` |
| `GET /api/v1/review-tasks/{id}` | `document:read` | `getReviewTask` |
| `POST /api/v1/review-tasks/{id}/resolve` | `review:write` | `resolveReviewTask` |
| `POST /api/v1/documents/{id}/corrections` | `review:write` | `correctDocument` |
| `GET /api/v1/exports/{id}` | `reconciliation:read` | `getExport` |
| `GET /api/v1/exports/{id}/download` | `reconciliation:read` | `downloadExport` |
| `GET /api/v1/suppliers` | `config:read` | `searchSuppliers` |
| `POST /api/v1/suppliers` | `config:write` | `createSupplier` |
| `POST /api/v1/suppliers/{id}/aliases` | `config:write` | `addSupplierAlias` |
| `GET /api/v1/admin/api-keys` | `admin:keys` | `listAPIKeys` |
| `POST /api/v1/admin/api-keys` | `admin:keys` | `createAPIKey` |
| `POST /api/v1/admin/api-keys/{id}/revoke` | `admin:keys` | `revokeAPIKey` |
| `GET /api/v1/artifacts/{id}/access` | `document:read` | `getArtifactAccess` |
| `GET /api/v1/artifacts/{id}/content` | `document:read` | `getArtifactContent` |
| `GET /api/v1/output-profiles` | `config:read` | `listOutputProfiles` |
| `POST /api/v1/output-profiles` | `config:write` | `createOutputProfile` |
| `GET /api/v1/output-profiles/{id}` | `config:read` | `getOutputProfile` |

Authorization verifies current key status and role permissions before dispatch. This table is documentation, not runtime policy; runtime source is apps/api/internal/auth/route_policy.go. Actual server registration tests verify policies; object ownership, worker authorization, RLS and financial separation remain open.
