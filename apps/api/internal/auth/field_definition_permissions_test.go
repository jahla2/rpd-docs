package auth

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestRequiredPermissionForFieldDefinitions(t *testing.T) {
	mux := allPolicyRoutes()
	tests := []struct {
		method, path, want string
	}{
		{http.MethodGet, "/api/v1/field-definitions", "config:read"},
		{http.MethodPost, "/api/v1/field-definitions", "config:write"},
		{http.MethodPut, "/api/v1/field-definitions/abc", "config:write"},
		{http.MethodDelete, "/api/v1/field-definitions/abc", "config:write"},
		{http.MethodGet, "/api/v1/field-definitions/abc", ""},
		{http.MethodPost, "/api/v1/field-definitions/abc", ""},
	}
	for _, tc := range tests {
		got, ok := mux.RoutePolicy(httptest.NewRequest(tc.method, tc.path, nil))
		if got != tc.want || ok != (tc.want != "") {
			t.Fatalf("%s %s permission=%q recognized=%v want=%q", tc.method, tc.path, got, ok, tc.want)
		}
	}
}
