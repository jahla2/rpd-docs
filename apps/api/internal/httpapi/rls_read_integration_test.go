package httpapi

import(
    "context"
    "net/http/httptest"
    "os"
    "strings"
    "testing"
    "time"
    "github.com/jackc/pgx/v5"
    "github.com/jackc/pgx/v5/pgxpool"
    "github.com/jahla2/rpd-docs/apps/api/internal/auth"
    "github.com/jahla2/rpd-docs/apps/api/internal/store"
)

func TestRLSReadHTTP(t *testing.T){
    dsn,lookup,owner:=os.Getenv("RPD_RLS_TEST_DATABASE_URL"),os.Getenv("RPD_RLS_TEST_LOOKUP_URL"),os.Getenv("RPD_RLS_TEST_OWNER_URL")
    if dsn==""||lookup==""||owner==""{t.Skip("disposable phase 2 database required")}
    ctx,cancel:=context.WithTimeout(context.Background(),30*time.Second);defer cancel()
    cfg,e:=pgx.ParseConfig(owner);if e!=nil||cfg.Database!="rpd_rls_sandbox"{t.Fatal("invalid owner database")}
    admin,e:=pgx.ConnectConfig(ctx,cfg);if e!=nil{t.Fatal("owner unavailable")};defer admin.Close(ctx)
    st,e:=store.NewRLSSandbox(ctx,dsn);if e!=nil{t.Fatal(e)};defer st.Close()
    keys,e:=store.NewSandboxKeyLookup(ctx,lookup);if e!=nil{t.Fatal(e)};defer keys.Close()
    if _,e=store.NewSandboxKeyLookup(ctx,owner);e==nil{t.Fatal("owner accepted as lookup")}
    pepper,_,e:=auth.GenerateAPIKey();if e!=nil{t.Fatal(e)}
    tokenA,prefixA,e:=auth.GenerateAPIKey();if e!=nil{t.Fatal(e)}
    tokenB,prefixB,e:=auth.GenerateAPIKey();if e!=nil{t.Fatal(e)}
    a,b:=newUUID(),newUUID();da,db,ja,jb:=newUUID(),newUUID(),newUUID(),newUUID()
    exec:=func(q string,args ...any){t.Helper();if _,e:=admin.Exec(ctx,q,args...);e!=nil{t.Fatal(e)}}
    for _,x:=range []struct{tenant,doc,job,token,prefix string}{{a,da,ja,tokenA,prefixA},{b,db,jb,tokenB,prefixB}}{
        exec("INSERT INTO tenants(id,name) VALUES($1,'Synthetic runtime')",x.tenant)
        exec("INSERT INTO documents(id,tenant_id,original_filename,mime_type,sha256,storage_uri) VALUES($1,$2,'synthetic.pdf','application/pdf',$3,'synthetic://private-path')",x.doc,x.tenant,strings.Repeat("a",64))
        exec("INSERT INTO processing_jobs(id,tenant_id,document_id,run_id) VALUES($1,$2,$3,gen_random_uuid())",x.job,x.tenant,x.doc)
        exec("INSERT INTO api_keys(tenant_id,name,key_prefix,secret_hash,role_code) VALUES($1,'Synthetic',$2,$3,'READER')",x.tenant,x.prefix,auth.HashToken(x.token,pepper))
    }
    h:=NewRLSReadSandbox(st,keys,pepper)
    check:=func(method,path,token,tenant string,want int){t.Helper()
        req:=httptest.NewRequest(method,path,nil);if token!=""{req.Header.Set("Authorization","Bearer "+token)}
        if tenant!=""{req.Header.Set("X-Tenant-ID",tenant)}
        w:=httptest.NewRecorder();h.ServeHTTP(w,req)
        if w.Code!=want{t.Fatalf("unexpected HTTP status: %s %d want %d",method,w.Code,want)}
        if strings.Contains(w.Body.String(),"private-path")||strings.Contains(w.Body.String(),tokenA)||strings.Contains(w.Body.String(),tokenB){t.Fatal("credential or storage path exposed")}
    }
    check("GET","/api/v1/documents/"+da,tokenA,b,200)
    check("GET","/api/v1/documents/"+db,tokenA,b,404)
    check("GET","/api/v1/jobs/"+jb,tokenA,b,404)
    check("GET","/api/v1/jobs/"+jb,tokenB,a,200)
    check("GET","/api/v1/documents/"+da,"",a,401)
    check("GET","/api/v1/documents/"+da,"invalid",a,401)
    check("GET","/api/v1/documents/"+da,tokenA[:len(tokenA)-1]+map[bool]string{true:"B",false:"A"}[strings.HasSuffix(tokenA,"A")],a,401)
    check("GET","/api/v1/documents/not-a-uuid",tokenA,a,404)
    exec("UPDATE api_keys SET expires_at=now()-interval '1 second' WHERE key_prefix=$1",prefixA)
    check("GET","/api/v1/documents/"+da,tokenA,a,401)
    exec("UPDATE api_keys SET expires_at=NULL WHERE key_prefix=$1",prefixA)
    check("POST","/api/v1/documents",tokenA,a,403)
    check("GET","/api/v1/documents/"+da+"/result",tokenA,a,403)
    check("GET","/api/v1/admin/api-keys",tokenA,a,403)
    exec("UPDATE api_keys SET status='REVOKED' WHERE key_prefix=$1",prefixA)
    check("GET","/api/v1/documents/"+da,tokenA,a,401)
    exec("UPDATE tenants SET status='SUSPENDED' WHERE id=$1",b)
    check("GET","/api/v1/jobs/"+jb,tokenB,b,401)
    // Confirm phase 2 revoked all document writes and did not grant key lookup to data runtime.
    poolCfg,e:=pgxpool.ParseConfig(dsn);if e!=nil{t.Fatal("invalid runtime pool configuration")}
    data,e:=pgx.ConnectConfig(ctx,poolCfg.ConnConfig);if e!=nil{t.Fatal("runtime login unavailable")};defer data.Close(ctx)
    for _,q:=range []string{"UPDATE public.documents SET original_filename='invalid'","INSERT INTO public.documents(id) VALUES(gen_random_uuid())","SELECT * FROM rpd_security.lookup_active_key('invalid')"}{
        if _,e=data.Exec(ctx,q);e==nil{t.Fatal("runtime privilege bypass")}
    }
    // Verify the actual lookup connection cannot read tables or set the owner role.
    c,e:=pgx.Connect(ctx,lookup);if e!=nil{t.Fatal("lookup login unavailable")};defer c.Close(ctx)
    for _,q:=range []string{"SELECT secret_hash FROM public.api_keys","SELECT * FROM public.documents","SET ROLE rpd_rls_lookup_owner"}{
        if _,e=c.Exec(ctx,q);e==nil{t.Fatal("bootstrap privilege bypass")}
    }
}
