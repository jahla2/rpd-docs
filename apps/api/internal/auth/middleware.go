package auth

import (
    "context"
    "encoding/json"
    "log/slog"
    "net/http"
    "strings"
    "time"

    "github.com/jahla2/rpd-docs/apps/api/internal/store"
)

type APIKeyStore interface {
    GetAPIKeyAuthByPrefix(context.Context, string) (store.APIKeyAuth, error)
    TouchAPIKey(context.Context, string)
}

type Middleware struct {
    Store APIKeyStore
    Mode string
    Pepper string
    Logger *slog.Logger
    Limiter *RateLimiter
}

func (m Middleware) Wrap(next http.Handler) http.Handler {
    mode:=strings.ToLower(strings.TrimSpace(m.Mode))
    if mode=="disabled" {
        // Explicit local-only mode is enforced by the API startup guard.
        return next
    }
    policy,policyOK:=next.(routePolicyProvider)
    return http.HandlerFunc(func(w http.ResponseWriter,r *http.Request){
        if mode!="api-key" && mode!="api_key" && mode!="apikey" && mode!="enabled" {
            authError(w,http.StatusServiceUnavailable,"AUTH_UNAVAILABLE","authentication unavailable"); return
        }
        if !policyOK {
            authError(w,http.StatusForbidden,"FORBIDDEN","route has no authorization policy"); return
        }
        required,known:=policy.RoutePolicy(r)
        if !known {
            authError(w,http.StatusForbidden,"FORBIDDEN","route has no authorization policy"); return
        }
        if required==publicHealth {
            next.ServeHTTP(w,r); return
        }
        token,ok:=requestAPIKey(r)
        if !ok {
            authError(w,http.StatusUnauthorized,"UNAUTHORIZED","valid API key required"); return
        }
        if m.Store==nil || strings.TrimSpace(m.Pepper)=="" {
            authError(w,http.StatusServiceUnavailable,"AUTH_UNAVAILABLE","authentication unavailable"); return
        }
        prefix,err:=ParseAPIKey(token)
        if err!=nil { authError(w,http.StatusUnauthorized,"UNAUTHORIZED","valid API key required"); return }

        key,err:=m.Store.GetAPIKeyAuthByPrefix(r.Context(),prefix)
        if err!=nil || key.Status!="ACTIVE" || key.ID=="" || key.TenantID=="" {
            authError(w,http.StatusUnauthorized,"UNAUTHORIZED","API key is invalid or inactive"); return
        }
        if key.ExpiresAt!=nil && !time.Now().UTC().Before(*key.ExpiresAt) {
            authError(w,http.StatusUnauthorized,"API_KEY_EXPIRED","API key has expired"); return
        }
        if !VerifyToken(token,m.Pepper,key.SecretHash) {
            authError(w,http.StatusUnauthorized,"UNAUTHORIZED","API key is invalid"); return
        }
        permissions:=make(map[string]bool,len(key.Permissions))
        for _,permission:=range key.Permissions { permissions[permission]=true }
        if !permissions[required] {
            authError(w,http.StatusForbidden,"FORBIDDEN","API key does not have the required permission"); return
        }
        if m.Limiter!=nil && !m.Limiter.Allow(key.ID) {
            w.Header().Set("Retry-After","1")
            authError(w,http.StatusTooManyRequests,"RATE_LIMITED","API key request rate exceeded")
            return
        }

        principal:=Principal{
            APIKeyID:key.ID,TenantID:key.TenantID,ActorID:"api-key:"+key.ID,
            Role:key.Role,Permissions:permissions,
        }
        m.Store.TouchAPIKey(r.Context(),key.ID)
        next.ServeHTTP(w,r.WithContext(WithPrincipal(r.Context(),principal)))
    })
}

// Accept exactly one credential carrier. Never fall back from a malformed or
// unsupported Authorization header to a different credential.
func requestAPIKey(r *http.Request) (string,bool) {
    authorization:=r.Header.Values("Authorization")
    apiKeys:=r.Header.Values("X-API-Key")
    if len(authorization)>1 || len(apiKeys)>1 || (len(authorization)>0 && len(apiKeys)>0) {
        return "",false
    }
    var token string
    if len(authorization)==1 { token=bearer(authorization[0]) }
    if len(apiKeys)==1 { token=strings.TrimSpace(apiKeys[0]) }
    // JWTs never enter machine-key lookup. JWT verification is isolated until
    // membership and tenant authorization are ready.
    return token,strings.HasPrefix(token,"rpd_") && !strings.ContainsAny(token,", \t\r\n")
}

func bearer(value string) string {
    value=strings.TrimSpace(value)
    if len(value)>7 && strings.EqualFold(value[:7],"Bearer ") { return strings.TrimSpace(value[7:]) }
    return ""
}

func authError(w http.ResponseWriter,status int,code,message string){
    w.Header().Set("Content-Type","application/json")
    w.WriteHeader(status)
    _=json.NewEncoder(w).Encode(map[string]any{"error":map[string]string{"code":code,"message":message}})
}
