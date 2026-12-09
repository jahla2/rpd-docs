// Explicit isolated synthetic metadata runtime. Never run behind a proxy.
package main
import(
    "context"
    "fmt"
    "net/http"
    "os"
    "time"
    "github.com/jahla2/rpd-docs/apps/api/internal/httpapi"
    "github.com/jahla2/rpd-docs/apps/api/internal/store"
)
func main(){
    if os.Getenv("RPD_RLS_READ_SANDBOX")!="synthetic"||os.Getenv("APP_ENV")!="development"||len(os.Getenv("API_KEY_PEPPER"))<32{
        fmt.Fprintln(os.Stderr,"explicit local sandbox configuration required");os.Exit(1)
    }
    ctx,cancel:=context.WithTimeout(context.Background(),10*time.Second);defer cancel()
    st,e:=store.NewRLSSandbox(ctx,os.Getenv("RPD_RLS_TEST_DATABASE_URL"));if e!=nil{fmt.Fprintln(os.Stderr,"restricted database unavailable");os.Exit(1)};defer st.Close()
    keys,e:=store.NewSandboxKeyLookup(ctx,os.Getenv("RPD_RLS_TEST_LOOKUP_URL"));if e!=nil{fmt.Fprintln(os.Stderr,"restricted lookup unavailable");os.Exit(1)};defer keys.Close()
    handler:=httpapi.NewRLSReadSandbox(st,keys,os.Getenv("API_KEY_PEPPER"))
    srv:=&http.Server{Addr:"127.0.0.1:8181",Handler:handler,ReadHeaderTimeout:5*time.Second,ReadTimeout:10*time.Second,WriteTimeout:10*time.Second,MaxHeaderBytes:16384}
    if e=srv.ListenAndServe();e!=nil&&e!=http.ErrServerClosed{fmt.Fprintln(os.Stderr,"sandbox listener failed");os.Exit(1)}
}
