package auth

import (
	"net/http"
	"path"
	"strings"
)

const publicHealth = "public:health"

// Every registered endpoint must have an explicit method and route-template
// policy. Existing machine-key permission codes are preserved.
var routePermissions = map[string]string{
	"GET /health/live": publicHealth,
	"GET /health/ready": publicHealth,
	"POST /api/v1/documents": "document:write",
	"GET /api/v1/documents/{id}": "document:read",
	"GET /api/v1/documents/{id}/result": "document:read",
	"GET /api/v1/documents/{id}/artifacts": "document:read",
	"POST /api/v1/documents/{id}/reprocess": "document:write",
	"GET /api/v1/jobs/{id}": "document:read",
	"GET /api/v1/jobs/{id}/steps": "document:read",
	"GET /api/v1/jobs/{id}/pages": "document:read",
	"GET /api/v1/jobs/{id}/events": "document:read",
	"GET /api/v1/document-types": "config:read",
	"POST /api/v1/document-types": "config:write",
	"GET /api/v1/document-types/{id}": "config:read",
	"PUT /api/v1/document-types/{id}": "config:write",
	"GET /api/v1/field-definitions": "config:read",
	"POST /api/v1/field-definitions": "config:write",
	"PUT /api/v1/field-definitions/{id}": "config:write",
	"DELETE /api/v1/field-definitions/{id}": "config:write",
	"POST /api/v1/mapping-templates/preview": "config:write",
	"GET /api/v1/mapping-templates": "config:read",
	"POST /api/v1/mapping-templates": "config:write",
	"GET /api/v1/mapping-templates/{id}": "config:read",
	"POST /api/v1/mapping-templates/{id}/preview": "config:write",
	"POST /api/v1/mapping-templates/{id}/versions": "config:write",
	"POST /api/v1/mapping-templates/{id}/activate": "config:write",
	"POST /api/v1/datasets": "config:write",
	"GET /api/v1/datasets/{id}": "config:read",
	"POST /api/v1/datasets/{id}/import": "config:write",
	"GET /api/v1/datasets/{id}/records": "config:read",
	"GET /api/v1/datasets/{id}/imports": "config:read",
	"POST /api/v1/reconciliation-runs": "reconciliation:write",
	"GET /api/v1/reconciliation-runs/{id}": "reconciliation:read",
	"POST /api/v1/reconciliation-runs/{id}/cancel": "reconciliation:write",
	"GET /api/v1/reconciliation-runs/{id}/events": "reconciliation:read",
	"GET /api/v1/reconciliation-runs/{id}/matches": "reconciliation:read",
	"GET /api/v1/reconciliation-runs/{id}/exceptions": "reconciliation:read",
	"POST /api/v1/reconciliation-runs/{id}/matches/{matchId}/approve": "review:write",
	"POST /api/v1/reconciliation-runs/{id}/matches/{matchId}/reject": "review:write",
	"POST /api/v1/reconciliation-runs/{id}/export": "reconciliation:write",
	"GET /api/v1/review-tasks": "document:read",
	"GET /api/v1/review-tasks/{id}": "document:read",
	"POST /api/v1/review-tasks/{id}/resolve": "review:write",
	"POST /api/v1/documents/{id}/corrections": "review:write",
	"GET /api/v1/exports/{id}": "reconciliation:read",
	"GET /api/v1/exports/{id}/download": "reconciliation:read",
	"GET /api/v1/suppliers": "config:read",
	"POST /api/v1/suppliers": "config:write",
	"POST /api/v1/suppliers/{id}/aliases": "config:write",
	"GET /api/v1/admin/api-keys": "admin:keys",
	"POST /api/v1/admin/api-keys": "admin:keys",
	"POST /api/v1/admin/api-keys/{id}/revoke": "admin:keys",
	"GET /api/v1/artifacts/{id}/access": "document:read",
	"GET /api/v1/artifacts/{id}/content": "document:read",
	"GET /api/v1/output-profiles": "config:read",
	"POST /api/v1/output-profiles": "config:write",
	"GET /api/v1/output-profiles/{id}": "config:read",
}

// PolicyMux owns the real router and its permission lookup. New endpoints
// without an explicit policy cannot be registered. The same ServeMux matches
// authorization and dispatch, including Go's implicit HEAD handling for GET.
type PolicyMux struct {
	mux *http.ServeMux
}

func NewPolicyMux() *PolicyMux {
	return &PolicyMux{mux: http.NewServeMux()}
}

func (m *PolicyMux) HandleFunc(pattern string, handler http.HandlerFunc) {
	if routePermissions[pattern] == "" {
		panic("missing API permission policy for " + pattern)
	}
	m.mux.HandleFunc(pattern, handler)
}

func (m *PolicyMux) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	m.mux.ServeHTTP(w, r)
}

// RoutePolicy rejects ambiguous paths before dispatch. Noncanonical paths,
// encoded path separators and redirects are not permission-bearing routes.
func (m *PolicyMux) RoutePolicy(r *http.Request) (string, bool) {
	p := r.URL.Path
	escaped := strings.ToLower(r.URL.EscapedPath())
	if p == "" || path.Clean(p) != p || strings.Contains(p, "\\") ||
		strings.Contains(escaped, "%2f") || strings.Contains(escaped, "%5c") {
		return "", false
	}
	_, pattern := m.mux.Handler(r)
	permission, ok := routePermissions[pattern]
	if !ok || permission == "" {
		return "", false
	}
	if permission == publicHealth && r.URL.EscapedPath() != p {
		return "", false
	}
	return permission, true
}

// WithHandler preserves route policy through the existing logging wrapper.
func (m *PolicyMux) WithHandler(handler http.Handler) http.Handler {
	return &policyHandler{Handler: handler, policy: m}
}

type policyHandler struct {
	http.Handler
	policy *PolicyMux
}

func (h *policyHandler) RoutePolicy(r *http.Request) (string, bool) {
	return h.policy.RoutePolicy(r)
}

type routePolicyProvider interface {
	RoutePolicy(*http.Request) (string, bool)
}
