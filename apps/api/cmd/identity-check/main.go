// Local-only verifier harness. Reads synthetic access tokens from stdin;
// never prints tokens or identity claims, and never opens an HTTP listener.
package main

import (
	"context"
	"fmt"
	"io"
	"os"
	"strings"
	"time"

	"github.com/jahla2/rpd-docs/apps/api/internal/auth/oidc"
)
func main(){
	if len(os.Args)!=2{fmt.Fprintln(os.Stderr,"expected customer or platform profile");os.Exit(2)}
	cfg:=oidc.Config{AllowLoopbackHTTP:true}
	switch os.Args[1]{
	case "customer":cfg.Issuer="http://127.0.0.1:8180/realms/rpd-customers";cfg.Audience="rpd-api";cfg.ClientID="rpd-web"
	case "platform":cfg.Issuer="http://127.0.0.1:8180/realms/rpd-platform";cfg.Audience="rpd-platform-api";cfg.ClientID="rpd-platform-web"
	default:fmt.Fprintln(os.Stderr,"unknown identity profile");os.Exit(2)
	}
	raw,err:=io.ReadAll(io.LimitReader(os.Stdin,16385))
	if err!=nil||len(raw)>16384{fmt.Fprintln(os.Stderr,"invalid input");os.Exit(1)}
	ctx,cancel:=context.WithTimeout(context.Background(),15*time.Second);defer cancel()
	v,err:=oidc.New(ctx,cfg)
	if err!=nil{fmt.Fprintln(os.Stderr,"identity discovery unavailable");os.Exit(2)}
	if _,err=v.VerifyAccessToken(ctx,strings.TrimSpace(string(raw)));err!=nil{fmt.Fprintln(os.Stderr,"access token rejected");os.Exit(1)}
	fmt.Println("PASS verified synthetic access token")
}
