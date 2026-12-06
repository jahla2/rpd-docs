package httpapi

import (
    "net/http"
    "regexp"
    "github.com/jahla2/rpd-docs/apps/api/internal/auth"
    "github.com/jahla2/rpd-docs/apps/api/internal/store"
)

var readSandboxID=regexp.MustCompile("^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")

// NewRLSReadSandbox exposes only explicitly supported metadata reads. It has
// no fallback tenant, no privileged store, no content or mutation handlers.
func NewRLSReadSandbox(st *store.RLSSandbox, keys *store.SandboxKeyLookup, pepper string) http.Handler{
    mux:=auth.NewPolicyMux()
    guard:=func(w http.ResponseWriter,r *http.Request,job bool){
        w.Header().Set("Cache-Control","no-store")
        p,ok:=auth.PrincipalFrom(r.Context())
        if !ok||p.TenantID==""||st==nil{writeError(w,401,"UNAUTHORIZED","verified tenant required");return}
        if !readSandboxID.MatchString(r.PathValue("id")){writeError(w,404,"NOT_FOUND","resource not found");return}
        // Never return physical storage paths in this restricted metadata API.
        if job{
            j,err:=st.GetJob(r.Context(),p.TenantID,r.PathValue("id"))
            if store.IsNotFound(err){writeError(w,404,"NOT_FOUND","job not found");return}
            if err!=nil{writeError(w,500,"DATABASE_FAILED","failed to read job");return}
            writeJSON(w,200,j);return
        }
        d,err:=st.GetDocument(r.Context(),p.TenantID,r.PathValue("id"))
        if store.IsNotFound(err){writeError(w,404,"NOT_FOUND","document not found");return}
        if err!=nil{writeError(w,500,"DATABASE_FAILED","failed to read document");return}
        writeJSON(w,200,map[string]any{"id":d.ID,"tenant_id":d.TenantID,"original_filename":d.OriginalFilename,
          "mime_type":d.MimeType,"sha256":d.SHA256,"document_type":d.DocumentType,"status":d.Status,"created_at":d.CreatedAt})
    }
    mux.HandleFunc("GET /api/v1/documents/{id}",func(w http.ResponseWriter,r *http.Request){guard(w,r,false)})
    mux.HandleFunc("GET /api/v1/jobs/{id}",func(w http.ResponseWriter,r *http.Request){guard(w,r,true)})
    if st==nil||keys==nil||len(pepper)<32{
        return http.HandlerFunc(func(w http.ResponseWriter,_ *http.Request){writeError(w,503,"AUTH_UNAVAILABLE","sandbox unavailable")})
    }
    return auth.Middleware{Store:keys,Mode:"api-key",Pepper:pepper,Limiter:auth.NewRateLimiter(20,40)}.Wrap(mux)
}
