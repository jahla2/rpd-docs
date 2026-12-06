package httpapi

import (
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestRegisteredRoutePolicies(t *testing.T) {
	logger:=slog.New(slog.NewTextHandler(io.Discard,nil))
	handler:=New(nil,nil,nil,"","","","",logger)
	policy,ok:=handler.(interface{RoutePolicy(*http.Request)(string,bool)})
	if !ok { t.Fatal("server logging wrapper lost authorization policy") }
	tests:=[]struct{method,path,permission string}{
		{"GET", "/health/live", "public:health"},
		{"GET", "/health/ready", "public:health"},
		{"POST", "/api/v1/documents", "document:write"},
		{"GET", "/api/v1/documents/sample-id", "document:read"},
		{"GET", "/api/v1/documents/sample-id/result", "document:read"},
		{"GET", "/api/v1/documents/sample-id/artifacts", "document:read"},
		{"POST", "/api/v1/documents/sample-id/reprocess", "document:write"},
		{"GET", "/api/v1/jobs/sample-id", "document:read"},
		{"GET", "/api/v1/jobs/sample-id/steps", "document:read"},
		{"GET", "/api/v1/jobs/sample-id/pages", "document:read"},
		{"GET", "/api/v1/jobs/sample-id/events", "document:read"},
		{"GET", "/api/v1/document-types", "config:read"},
		{"POST", "/api/v1/document-types", "config:write"},
		{"GET", "/api/v1/document-types/sample-id", "config:read"},
		{"PUT", "/api/v1/document-types/sample-id", "config:write"},
		{"GET", "/api/v1/field-definitions", "config:read"},
		{"POST", "/api/v1/field-definitions", "config:write"},
		{"PUT", "/api/v1/field-definitions/sample-id", "config:write"},
		{"DELETE", "/api/v1/field-definitions/sample-id", "config:write"},
		{"POST", "/api/v1/mapping-templates/preview", "config:write"},
		{"GET", "/api/v1/mapping-templates", "config:read"},
		{"POST", "/api/v1/mapping-templates", "config:write"},
		{"GET", "/api/v1/mapping-templates/sample-id", "config:read"},
		{"POST", "/api/v1/mapping-templates/sample-id/preview", "config:write"},
		{"POST", "/api/v1/mapping-templates/sample-id/versions", "config:write"},
		{"POST", "/api/v1/mapping-templates/sample-id/activate", "config:write"},
		{"POST", "/api/v1/datasets", "config:write"},
		{"GET", "/api/v1/datasets/sample-id", "config:read"},
		{"POST", "/api/v1/datasets/sample-id/import", "config:write"},
		{"GET", "/api/v1/datasets/sample-id/records", "config:read"},
		{"GET", "/api/v1/datasets/sample-id/imports", "config:read"},
		{"POST", "/api/v1/reconciliation-runs", "reconciliation:write"},
		{"GET", "/api/v1/reconciliation-runs/sample-id", "reconciliation:read"},
		{"POST", "/api/v1/reconciliation-runs/sample-id/cancel", "reconciliation:write"},
		{"GET", "/api/v1/reconciliation-runs/sample-id/events", "reconciliation:read"},
		{"GET", "/api/v1/reconciliation-runs/sample-id/matches", "reconciliation:read"},
		{"GET", "/api/v1/reconciliation-runs/sample-id/exceptions", "reconciliation:read"},
		{"POST", "/api/v1/reconciliation-runs/sample-id/matches/sample-match/approve", "review:write"},
		{"POST", "/api/v1/reconciliation-runs/sample-id/matches/sample-match/reject", "review:write"},
		{"POST", "/api/v1/reconciliation-runs/sample-id/export", "reconciliation:write"},
		{"GET", "/api/v1/review-tasks", "document:read"},
		{"GET", "/api/v1/review-tasks/sample-id", "document:read"},
		{"POST", "/api/v1/review-tasks/sample-id/resolve", "review:write"},
		{"POST", "/api/v1/documents/sample-id/corrections", "review:write"},
		{"GET", "/api/v1/exports/sample-id", "reconciliation:read"},
		{"GET", "/api/v1/exports/sample-id/download", "reconciliation:read"},
		{"GET", "/api/v1/suppliers", "config:read"},
		{"POST", "/api/v1/suppliers", "config:write"},
		{"POST", "/api/v1/suppliers/sample-id/aliases", "config:write"},
		{"GET", "/api/v1/admin/api-keys", "admin:keys"},
		{"POST", "/api/v1/admin/api-keys", "admin:keys"},
		{"POST", "/api/v1/admin/api-keys/sample-id/revoke", "admin:keys"},
		{"GET", "/api/v1/artifacts/sample-id/access", "document:read"},
		{"GET", "/api/v1/artifacts/sample-id/content", "document:read"},
		{"GET", "/api/v1/output-profiles", "config:read"},
		{"POST", "/api/v1/output-profiles", "config:write"},
		{"GET", "/api/v1/output-profiles/sample-id", "config:read"},
	}
	for _,tc:=range tests {
		t.Run(tc.method+" "+tc.path,func(t *testing.T){
			got,ok:=policy.RoutePolicy(httptest.NewRequest(tc.method,tc.path,nil))
			if !ok||got!=tc.permission {t.Fatalf("permission=%q recognized=%v want=%q",got,ok,tc.permission)}
			if strings.HasPrefix(tc.path,"/api/")&&strings.HasPrefix(got,"public:"){t.Fatal("protected route became public")}
		})
	}
}
