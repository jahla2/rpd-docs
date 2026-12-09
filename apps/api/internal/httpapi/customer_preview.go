package httpapi

import (
 "errors"
 "net/http"
 "strings"
 "github.com/jahla2/rpd-docs/apps/api/internal/auth/oidc"
 "github.com/jahla2/rpd-docs/apps/api/internal/store"
)

// Dedicated synthetic endpoint. It does not mount any legacy API routes.
func NewCustomerPreview(st *store.RLSSandbox,v *oidc.Verifier)http.Handler{
 return http.HandlerFunc(func(w http.ResponseWriter,r *http.Request){
  w.Header().Set("Cache-Control","no-store")
  w.Header().Set("X-Content-Type-Options","nosniff")
  if r.Method!="GET"||r.URL.Path!="/api/v1/customer-preview"||r.URL.EscapedPath()!=r.URL.Path{writeError(w,404,"NOT_FOUND","not found");return}
  if st==nil||v==nil{writeError(w,503,"UNAVAILABLE","preview unavailable");return}
  values:=r.Header.Values("Authorization")
  if len(values)!=1||len(r.Header.Values("X-API-Key"))!=0||!strings.HasPrefix(values[0],"Bearer "){writeError(w,401,"UNAUTHORIZED","valid access token required");return}
  identity,e:=v.VerifyAccessToken(r.Context(),strings.TrimPrefix(values[0],"Bearer "))
  if e!=nil{writeError(w,401,"UNAUTHORIZED","valid access token required");return}
  q:=r.URL.Query();if len(q)!=1||len(q["tenant"])!=1||!readSandboxID.MatchString(q.Get("tenant")){writeError(w,400,"INVALID_TENANT","select a tenant");return}
  rows,e:=st.CustomerPreview(r.Context(),identity.Issuer,identity.Subject,q.Get("tenant"))
  if errors.Is(e,store.ErrCustomerPreviewDenied){writeError(w,403,"FORBIDDEN","membership or permission required");return}
  if e!=nil{writeError(w,503,"UNAVAILABLE","preview unavailable");return}
  writeJSON(w,200,map[string]any{"items":rows})
 })
}
