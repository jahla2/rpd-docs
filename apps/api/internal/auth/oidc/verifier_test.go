package oidc

import (
	"context"
	"crypto/rand"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"errors"
	"math/big"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

func rsaKey(t *testing.T)*rsa.PrivateKey{
	t.Helper();k,e:=rsa.GenerateKey(rand.Reader,2048);if e!=nil{t.Fatal(e)};return k
}
type issuerFixture struct{
	mu sync.Mutex
	server *httptest.Server
	keys map[string]*rsa.PrivateKey
	requests int
	unavailable bool
	badDiscovery bool
}
func issuer(t *testing.T)*issuerFixture{
	f:=&issuerFixture{keys:map[string]*rsa.PrivateKey{"old":rsaKey(t)}}
	f.server=httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter,r *http.Request){
		f.mu.Lock();defer f.mu.Unlock()
		switch r.URL.Path{
		case "/.well-known/openid-configuration":
			uri:=f.server.URL+"/protocol/openid-connect/certs"
			if f.badDiscovery{uri="http://127.0.0.1:1/foreign"}
			_ = json.NewEncoder(w).Encode(map[string]string{"issuer":f.server.URL,"jwks_uri":uri})
		case "/protocol/openid-connect/certs":
			f.requests++
			if f.unavailable{w.WriteHeader(503);return}
			keys:=[]map[string]string{}
			for id,k:=range f.keys{
				keys=append(keys,map[string]string{"kid":id,"kty":"RSA","use":"sig","alg":"RS256",
					"n":base64.RawURLEncoding.EncodeToString(k.N.Bytes()),
					"e":base64.RawURLEncoding.EncodeToString(big.NewInt(int64(k.E)).Bytes())})
			}
			_ =json.NewEncoder(w).Encode(map[string]any{"keys":keys})
		default:w.WriteHeader(404)
		}
	}))
	t.Cleanup(f.server.Close)
	return f
}
func(f *issuerFixture) config()Config{return Config{Issuer:f.server.URL,Audience:"rpd-api",ClientID:"rpd-web",AllowLoopbackHTTP:true}}
func sign(t *testing.T,key any,method jwt.SigningMethod,kid string,c jwt.MapClaims,header map[string]any)string{
	t.Helper();tok:=jwt.NewWithClaims(method,c);tok.Header["kid"]=kid
	for k,v:=range header{tok.Header[k]=v}
	s,e:=tok.SignedString(key);if e!=nil{t.Fatal(e)};return s
}
func tokenClaims(iss string,now time.Time)jwt.MapClaims{
	return jwt.MapClaims{"iss":iss,"sub":"synthetic-user","aud":[]string{"account","rpd-api"},"azp":"rpd-web",
		"typ":"Bearer","iat":now.Unix(),"exp":now.Add(5*time.Minute).Unix()}
}
func TestAccessTokenMatrix(t *testing.T){
	f:=issuer(t);v,e:=New(context.Background(),f.config());if e!=nil{t.Fatal(e)}
	now:=time.Now().Truncate(time.Second);v.now=func()time.Time{return now}
	tests:=[]struct{name string;change func(jwt.MapClaims);header map[string]any;method jwt.SigningMethod;wrongKey bool;valid bool}{
		{name:"valid",valid:true},
		{name:"string audience",change:func(c jwt.MapClaims){c["aud"]="rpd-api"},valid:true},
		{name:"wrong issuer",change:func(c jwt.MapClaims){c["iss"]="https://other.example.invalid/realms/workforce"}},
		{name:"wrong audience",change:func(c jwt.MapClaims){c["aud"]="rpd-platform-api"}},
		{name:"wrong client",change:func(c jwt.MapClaims){c["azp"]="rpd-platform-web"}},
		{name:"ID token",change:func(c jwt.MapClaims){c["typ"]="ID"}},
		{name:"refresh token",change:func(c jwt.MapClaims){c["typ"]="Refresh"}},
		{name:"missing type",change:func(c jwt.MapClaims){delete(c,"typ")}},
		{name:"missing subject",change:func(c jwt.MapClaims){delete(c,"sub")}},
		{name:"missing expiry",change:func(c jwt.MapClaims){delete(c,"exp")}},
		{name:"missing issued at",change:func(c jwt.MapClaims){delete(c,"iat")}},
		{name:"expired",change:func(c jwt.MapClaims){c["iat"]=now.Add(-6*time.Minute).Unix();c["exp"]=now.Add(-time.Minute).Unix()}},
		{name:"future issued at",change:func(c jwt.MapClaims){c["iat"]=now.Add(time.Minute).Unix()}},
		{name:"not yet valid",change:func(c jwt.MapClaims){c["nbf"]=now.Add(time.Minute).Unix()}},
		{name:"excessive lifetime",change:func(c jwt.MapClaims){c["exp"]=now.Add(time.Hour).Unix()}},
		{name:"forged signature",wrongKey:true},
		{name:"HS256",method:jwt.SigningMethodHS256},
		{name:"none",method:jwt.SigningMethodNone},
		{name:"untrusted key URL",header:map[string]any{"jku":"https://invalid.example/key"}},
		{name:"embedded key",header:map[string]any{"jwk":map[string]string{"kty":"RSA"}}},
		{name:"critical extension",header:map[string]any{"crit":[]string{"custom"}}},
		{name:"untrusted tenant and roles ignored",change:func(c jwt.MapClaims){c["tenant_id"]="other-tenant";c["realm_access"]=map[string]any{"roles":[]string{"ADMIN"}}},valid:true},
	}
	other:=rsaKey(t)
	for _,tc:=range tests{t.Run(tc.name,func(t *testing.T){
		c:=tokenClaims(f.server.URL,now);if tc.change!=nil{tc.change(c)}
		method:=tc.method;if method==nil{method=jwt.SigningMethodRS256}
		var key any=f.keys["old"];if tc.wrongKey{key=other}
		if method==jwt.SigningMethodHS256{key=[]byte("synthetic-test-only")}
		if method==jwt.SigningMethodNone{key=jwt.UnsafeAllowNoneSignatureType}
		raw:=sign(t,key,method,"old",c,tc.header)
		got,err:=v.VerifyAccessToken(context.Background(),raw)
		if tc.valid {if err!=nil||got.Subject!="synthetic-user"||got.Issuer!=f.server.URL{t.Fatal("valid identity rejected",err)}} else if err==nil{t.Fatal("invalid token accepted")}
	})}
	for _,raw:=range []string{"","not-a-jwt",strings.Repeat("x",maxToken+1)}{
		if _,err:=v.VerifyAccessToken(context.Background(),raw);!errors.Is(err,ErrInvalidToken){t.Fatal("malformed input accepted")}
	}
}
func TestRotationAndOutage(t *testing.T){
	f:=issuer(t);v,e:=New(context.Background(),f.config());if e!=nil{t.Fatal(e)}
	now:=time.Now().Add(20*time.Second);v.now=func()time.Time{return now}
	old:=f.keys["old"];fresh:=rsaKey(t)
	f.mu.Lock();f.keys["new"]=fresh;f.mu.Unlock()
	ctx:=context.Background()
	raw:=sign(t,fresh,jwt.SigningMethodRS256,"new",tokenClaims(f.server.URL,now),nil)
	if _,e:=v.VerifyAccessToken(ctx,raw);e!=nil{t.Fatal("rotated key rejected",e)}
	f.mu.Lock();before:=f.requests;f.mu.Unlock()
	for i:=0;i<5;i++{
		bad:=sign(t,old,jwt.SigningMethodRS256,"unknown",tokenClaims(f.server.URL,now),nil)
		if _,e:=v.VerifyAccessToken(ctx,bad);e==nil{t.Fatal("unknown key accepted")}
	}
	f.mu.Lock();if f.requests!=before{t.Error("unknown kid refreshed too frequently")};f.unavailable=true;f.mu.Unlock()
	now=now.Add(cacheTTL+time.Second)
	raw=sign(t,fresh,jwt.SigningMethodRS256,"new",tokenClaims(f.server.URL,now),nil)
	if _,e:=v.VerifyAccessToken(ctx,raw);!errors.Is(e,ErrIdentityUnavailable){t.Fatal("expired cache did not fail closed",e)}
	f.mu.Lock();f.unavailable=false;delete(f.keys,"old");f.mu.Unlock()
	now=now.Add(refreshInterval+time.Second)
	raw=sign(t,old,jwt.SigningMethodRS256,"old",tokenClaims(f.server.URL,now),nil)
	if _,e:=v.VerifyAccessToken(ctx,raw);e==nil{t.Fatal("retired signing key accepted after refresh")}
	raw=sign(t,fresh,jwt.SigningMethodRS256,"new",tokenClaims(f.server.URL,now),nil)
	if _,e:=v.VerifyAccessToken(ctx,raw);e!=nil{t.Fatal("recovered key rejected",e)}
}
func TestDiscoveryPolicy(t *testing.T){
	f:=issuer(t);cfg:=f.config();cfg.AllowLoopbackHTTP=false
	if _,e:=New(context.Background(),cfg);e==nil{t.Fatal("HTTP allowed without explicit local setting")}
	cfg=f.config();cfg.Issuer="http://example.invalid"
	if _,e:=New(context.Background(),cfg);e==nil{t.Fatal("nonloopback HTTP accepted")}
	f.mu.Lock();f.badDiscovery=true;f.mu.Unlock()
	if _,e:=New(context.Background(),f.config());e==nil{t.Fatal("foreign JWKS URI accepted")}
}

func TestLocalDockerTransportRejectsNonSyntheticProfile(t *testing.T){
 for _,cfg:=range []Config{
  {Issuer:"https://example.invalid/realms/rpd-customers",Audience:"rpd-api",ClientID:"rpd-web",AllowLoopbackHTTP:true,LocalDockerTransport:true},
  {Issuer:"http://127.0.0.1:8180/realms/rpd-customers",Audience:"rpd-platform-api",ClientID:"rpd-web",AllowLoopbackHTTP:true,LocalDockerTransport:true},
  {Issuer:"http://127.0.0.1:8180/realms/rpd-customers",Audience:"rpd-api",ClientID:"rpd-web",LocalDockerTransport:true},
 }{
  if _,err:=New(context.Background(),cfg);!errors.Is(err,ErrIdentityUnavailable){t.Fatal("invalid container transport accepted",err)}
 }
}
