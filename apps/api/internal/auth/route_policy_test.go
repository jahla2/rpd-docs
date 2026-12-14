package auth

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/jahla2/rpd-docs/apps/api/internal/store"
)

func allPolicyRoutes() *PolicyMux {
	mux := NewPolicyMux()
	for pattern := range routePermissions {
		mux.HandleFunc(pattern, func(w http.ResponseWriter, _ *http.Request) {
			w.WriteHeader(http.StatusNoContent)
		})
	}
	return mux
}

func TestAllPolicyRoutes(t *testing.T) {
	mux := allPolicyRoutes()
	for pattern, want := range routePermissions {
		method, uri, _ := strings.Cut(pattern, " ")
		uri = strings.ReplaceAll(strings.ReplaceAll(uri, "{id}", "sample-id"), "{matchId}", "sample-match")
		t.Run(pattern, func(t *testing.T) {
			got, ok := mux.RoutePolicy(httptest.NewRequest(method, uri, nil))
			if !ok || got != want {
				t.Fatalf("permission %q, recognized %v; want %q", got, ok, want)
			}
			if method == http.MethodGet {
				got, ok = mux.RoutePolicy(httptest.NewRequest(http.MethodHead, uri, nil))
				if !ok || got != want {
					t.Fatalf("HEAD permission %q, recognized %v; want %q", got, ok, want)
				}
			}
		})
	}
}

func TestUnknownAndAmbiguousRoutesDenied(t *testing.T) {
	mux := allPolicyRoutes()
	tests := []struct{ method, path string }{
		{"GET", "/health/debug"}, {"POST", "/health/live"},
		{"GET", "/api/v1/future"}, {"GET", "/api/v1/documents-extra"},
		{"POST", "/api/v1/documents/sample-id"}, {"OPTIONS", "/api/v1/documents"},
		{"GET", "/api/v1/documents/sample-id/unknown"},
		{"GET", "/api/v1/documents/../jobs/sample-id"},
		{"GET", "/api/v1/documents/%2e%2e/jobs/sample-id"},
		{"GET", "/api/v1/documents/sample%2fid"},
		{"GET", "/api/v1/documents/sample%5cid"},
		{"GET", "/api/v1//documents/sample-id"},
		{"GET", "/api/v1/documents/sample-id/"},
		{"GET", "/health/%6cive"},
	}
	for _, tc := range tests {
		t.Run(tc.method+" "+tc.path, func(t *testing.T) {
			if got, ok := mux.RoutePolicy(httptest.NewRequest(tc.method, tc.path, nil)); ok {
				t.Fatalf("unexpected permission %q", got)
			}
			w := httptest.NewRecorder()
			Middleware{Mode: "api-key"}.Wrap(mux).ServeHTTP(w, httptest.NewRequest(tc.method, tc.path, nil))
			if w.Code != http.StatusForbidden {
				t.Fatalf("got %d, want 403", w.Code)
			}
		})
	}
}

func TestUnmappedRegistrationPanics(t *testing.T) {
	defer func() {
		if recover() == nil {
			t.Error("unmapped route registered")
		}
	}()
	NewPolicyMux().HandleFunc("GET /api/v1/new-feature", func(http.ResponseWriter, *http.Request) {})
}

type fakeKeyStore struct {
	key store.APIKeyAuth
	err error
	lookups, touches int
}

func (f *fakeKeyStore) GetAPIKeyAuthByPrefix(_ context.Context, _ string) (store.APIKeyAuth, error) {
	f.lookups++
	return f.key, f.err
}
func (f *fakeKeyStore) TouchAPIKey(_ context.Context, _ string) { f.touches++ }

func TestAPIKeyAuthorization(t *testing.T) {
	token, _, err := GenerateAPIKey()
	if err != nil { t.Fatal(err) }
	pepper := "synthetic-test-only"
	past := time.Now().Add(-time.Hour)
	future := time.Now().Add(time.Hour)
	tests := []struct {
		name, method, uri, mode, carrier string
		grants []string
		status string
		expiry *time.Time
		storeError bool
		want, lookups, touches int
	}{
		{"reader document", "GET", "/api/v1/documents/id", "api-key", "bearer", []string{"document:read"}, "ACTIVE", &future, false, 204, 1, 1},
		{"reader cannot upload", "POST", "/api/v1/documents", "api-key", "bearer", []string{"document:read"}, "ACTIVE", nil, false, 403, 1, 0},
		{"operator cannot approve", "POST", "/api/v1/reconciliation-runs/id/matches/m/approve", "api-key", "key", []string{"reconciliation:write"}, "ACTIVE", nil, false, 403, 1, 0},
		{"reviewer approval route", "POST", "/api/v1/reconciliation-runs/id/matches/m/approve", "api-key", "key", []string{"review:write"}, "ACTIVE", nil, false, 204, 1, 1},
		{"reader cannot admin", "GET", "/api/v1/admin/api-keys", "api-key", "key", []string{"document:read"}, "ACTIVE", nil, false, 403, 1, 0},
		{"admin keys", "GET", "/api/v1/admin/api-keys", "api-key", "key", []string{"admin:keys"}, "ACTIVE", nil, false, 204, 1, 1},
		{"revoked key", "GET", "/api/v1/documents/id", "api-key", "key", []string{"document:read"}, "REVOKED", nil, false, 401, 1, 0},
		{"expired key", "GET", "/api/v1/documents/id", "api-key", "key", []string{"document:read"}, "ACTIVE", &past, false, 401, 1, 0},
		{"missing key", "GET", "/api/v1/documents/id", "api-key", "", nil, "ACTIVE", nil, false, 401, 0, 0},
		{"ambiguous carriers", "GET", "/api/v1/documents/id", "api-key", "both", nil, "ACTIVE", nil, false, 401, 0, 0},
		{"malformed authorization no downgrade", "GET", "/api/v1/documents/id", "api-key", "malformed", nil, "ACTIVE", nil, false, 401, 0, 0},
		{"duplicate header", "GET", "/api/v1/documents/id", "api-key", "duplicate", nil, "ACTIVE", nil, false, 401, 0, 0},
		{"wrong token", "GET", "/api/v1/documents/id", "api-key", "wrong", nil, "ACTIVE", nil, false, 401, 1, 0},
		{"store unavailable", "GET", "/api/v1/documents/id", "api-key", "key", nil, "ACTIVE", nil, true, 401, 1, 0},
		{"unknown mode", "GET", "/health/live", "typo", "", nil, "ACTIVE", nil, false, 503, 0, 0},
		{"public health", "GET", "/health/live", "api-key", "", nil, "ACTIVE", nil, false, 204, 0, 0},
		{"head health", "HEAD", "/health/ready", "api-key", "", nil, "ACTIVE", nil, false, 204, 0, 0},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			f := &fakeKeyStore{key: store.APIKeyAuth{ID:"key-id",TenantID:"tenant-a",Role:"SYNTHETIC",Status:tc.status,ExpiresAt:tc.expiry,SecretHash:HashToken(token,pepper),Permissions:tc.grants}}
			if tc.storeError { f.err=errors.New("synthetic lookup failure") }
			mux:=NewPolicyMux()
			for pattern, perm:=range routePermissions {
				permission:=perm
				mux.HandleFunc(pattern,func(w http.ResponseWriter,r *http.Request){
					if permission!=publicHealth {
						p,ok:=PrincipalFrom(r.Context())
						if !ok || p.TenantID!="tenant-a" || p.APIKeyID!="key-id" || !p.Permissions[permission] { t.Error("missing verified principal") }
					}
					w.WriteHeader(http.StatusNoContent)
				})
			}
			req:=httptest.NewRequest(tc.method,tc.uri,nil)
			req.Header.Set("X-Tenant-ID","tenant-b")
			switch tc.carrier {
			case "bearer": req.Header.Set("Authorization","Bearer "+token)
			case "key": req.Header.Set("X-API-Key",token)
			case "both": req.Header.Set("Authorization","Bearer "+token); req.Header.Set("X-API-Key",token)
			case "malformed": req.Header.Set("Authorization","Basic invalid"); req.Header.Set("X-API-Key",token)
			case "duplicate": req.Header.Add("X-API-Key",token); req.Header.Add("X-API-Key",token)
			case "wrong": req.Header.Set("X-API-Key",token+"x")
			}
			w:=httptest.NewRecorder()
			Middleware{Store:f,Mode:tc.mode,Pepper:pepper}.Wrap(mux.WithHandler(mux)).ServeHTTP(w,req)
			if w.Code!=tc.want || f.lookups!=tc.lookups || f.touches!=tc.touches {
				t.Fatalf("status=%d lookups=%d touches=%d; want %d %d %d",w.Code,f.lookups,f.touches,tc.want,tc.lookups,tc.touches)
			}
			if strings.Contains(w.Body.String(),token) { t.Fatal("credential leaked") }
		})
	}
}

func TestUnwrappedRouterDenied(t *testing.T) {
	w:=httptest.NewRecorder()
	Middleware{Mode:"api-key"}.Wrap(http.HandlerFunc(func(http.ResponseWriter,*http.Request){t.Error("unprotected handler reached")})).ServeHTTP(w,httptest.NewRequest("GET","/health/live",nil))
	if w.Code!=http.StatusForbidden { t.Fatalf("got %d",w.Code) }
}

func TestJWTNeverFallsBackToMachineKey(t *testing.T) {
	f:=&fakeKeyStore{}
	h:=Middleware{Store:f,Mode:"api-key",Pepper:"synthetic"}.Wrap(allPolicyRoutes())
	for _,header:=range []string{"Authorization","X-API-Key"}{
		r:=httptest.NewRequest("GET","/api/v1/documents/id",nil)
		raw:="synthetic.jwt.value"
		if header=="Authorization"{raw="Bearer "+raw}
		r.Header.Set(header,raw)
		w:=httptest.NewRecorder();h.ServeHTTP(w,r)
		if w.Code!=401||f.lookups!=0||f.touches!=0{t.Fatal("JWT entered API-key lookup")}
	}
}
