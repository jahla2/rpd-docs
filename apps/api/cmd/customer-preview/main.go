// Local synthetic read-only application integration; never expose publicly.
package main

import (
 "context"
 "fmt"
 "net/http"
 "os"
 "time"
 "github.com/jahla2/rpd-docs/apps/api/internal/auth/oidc"
 "github.com/jahla2/rpd-docs/apps/api/internal/httpapi"
 "github.com/jahla2/rpd-docs/apps/api/internal/store"
)
func main(){
 if os.Getenv("RPD_CONNECTED_PREVIEW")!="synthetic"||os.Getenv("APP_ENV")!="development"{fmt.Fprintln(os.Stderr,"explicit synthetic preview required");os.Exit(1)}
 ctx,cancel:=context.WithTimeout(context.Background(),15*time.Second);defer cancel()
 st,e:=store.NewRLSSandbox(ctx,os.Getenv("RPD_RLS_TEST_DATABASE_URL"));if e!=nil{fmt.Fprintln(os.Stderr,"restricted database unavailable");os.Exit(1)};defer st.Close()
 v,e:=oidc.New(ctx,oidc.Config{Issuer:"http://127.0.0.1:8180/realms/rpd-customers",Audience:"rpd-api",ClientID:"rpd-web",AllowLoopbackHTTP:true});if e!=nil{fmt.Fprintln(os.Stderr,"identity provider unavailable");os.Exit(1)}
 cancel()
 srv:=&http.Server{Addr:"127.0.0.1:8182",Handler:httpapi.NewCustomerPreview(st,v),ReadHeaderTimeout:5*time.Second,ReadTimeout:10*time.Second,WriteTimeout:15*time.Second,MaxHeaderBytes:32768}
 if e=srv.ListenAndServe();e!=nil&&e!=http.ErrServerClosed{fmt.Fprintln(os.Stderr,"preview listener failed");os.Exit(1)}
}
