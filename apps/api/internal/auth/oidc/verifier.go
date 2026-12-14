// Package oidc verifies Keycloak access tokens. Identity verification is not
// application authorization: no tenant or permission is derived from a JWT.
package oidc

import (
	"context"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"errors"
	"io"
	"math/big"
	"net"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

const (
	cacheTTL = 5 * time.Minute
	refreshInterval = 10 * time.Second
	maxJSON = 256 << 10
	maxToken = 16 << 10
)

var ErrInvalidToken = errors.New("invalid access token")
var ErrIdentityUnavailable = errors.New("identity verification unavailable")

type Config struct {
	Issuer string
	Audience string
	ClientID string
	// HTTP is restricted to numeric loopback and only for local tests.
	AllowLoopbackHTTP bool
	// Fixed internal transport for the isolated synthetic Compose project only.
	LocalDockerTransport bool
}

// Identity deliberately has no tenant, grants or application role.
type Identity struct {
	Issuer string
	Subject string
	ClientID string
	ExpiresAt time.Time
}

type claims struct {
	jwt.RegisteredClaims
	Type string `json:"typ"`
	AuthorizedParty string `json:"azp"`
}

type Verifier struct {
	cfg Config
	client *http.Client
	mu sync.Mutex
	keys map[string]*rsa.PublicKey
	expires time.Time
	lastAttempt time.Time
	now func() time.Time
}

func New(ctx context.Context, cfg Config) (*Verifier,error) {
	u,err:=url.Parse(cfg.Issuer)
	if err!=nil || u.Host=="" || u.User!=nil || u.RawQuery!="" || u.ForceQuery || u.Fragment!="" ||
		strings.HasSuffix(cfg.Issuer,"/") || strings.TrimSpace(cfg.Audience)=="" || strings.TrimSpace(cfg.ClientID)=="" {
		return nil,ErrIdentityUnavailable
	}
	ip:=net.ParseIP(u.Hostname())
	if u.Scheme!="https" && !(u.Scheme=="http" && cfg.AllowLoopbackHTTP && ip!=nil && ip.IsLoopback()) {
		return nil,ErrIdentityUnavailable
	}
	if cfg.LocalDockerTransport && (!cfg.AllowLoopbackHTTP || cfg.Issuer!="http://127.0.0.1:8180/realms/rpd-customers" || cfg.Audience!="rpd-api" || cfg.ClientID!="rpd-web") { return nil,ErrIdentityUnavailable }
	// No proxy environment, redirects or token-provided key URLs.
	transport:=http.DefaultTransport.(*http.Transport).Clone()
	transport.Proxy=nil
	v:=&Verifier{cfg:cfg,client:&http.Client{Transport:transport,Timeout:5*time.Second,
		CheckRedirect:func(*http.Request,[]*http.Request)error{return http.ErrUseLastResponse}},
		now:time.Now}
	var metadata struct {
		Issuer string `json:"issuer"`
		JWKSURI string `json:"jwks_uri"`
	}
	if err:=v.fetch(ctx,cfg.Issuer+"/.well-known/openid-configuration",&metadata);err!=nil ||
		metadata.Issuer!=cfg.Issuer || metadata.JWKSURI!=cfg.Issuer+"/protocol/openid-connect/certs" {
		return nil,ErrIdentityUnavailable
	}
	v.mu.Lock()
	defer v.mu.Unlock()
	if err:=v.refresh(ctx);err!=nil{return nil,err}
	return v,nil
}

func(v *Verifier) fetch(ctx context.Context, endpoint string, dest any)error{
	if v.cfg.LocalDockerTransport {
		// Issuer and advertised URLs remain browser-facing; only transport changes.
		if endpoint!=v.cfg.Issuer+"/.well-known/openid-configuration" && endpoint!=v.cfg.Issuer+"/protocol/openid-connect/certs" { return ErrIdentityUnavailable }
		endpoint="http://keycloak:8080"+strings.TrimPrefix(endpoint,"http://127.0.0.1:8180")
	}
	req,err:=http.NewRequestWithContext(ctx,http.MethodGet,endpoint,nil)
	if err!=nil{return ErrIdentityUnavailable}
	req.Header.Set("Accept","application/json")
	res,err:=v.client.Do(req)
	if err!=nil{return ErrIdentityUnavailable}
	defer res.Body.Close()
	if res.StatusCode!=http.StatusOK{return ErrIdentityUnavailable}
	body,err:=io.ReadAll(io.LimitReader(res.Body,maxJSON+1))
	if err!=nil || len(body)>maxJSON || json.Unmarshal(body,dest)!=nil{return ErrIdentityUnavailable}
	return nil
}

// refresh is serialized under mu. Unknown-kid refreshes are globally throttled
// per verifier; stale keys are never used after cache expiry.
func(v *Verifier) refresh(ctx context.Context)error{
	v.lastAttempt=v.now()
	var jwks struct{Keys []struct{
		KID string `json:"kid"`
		KTY string `json:"kty"`
		Use string `json:"use"`
		Alg string `json:"alg"`
		N string `json:"n"`
		E string `json:"e"`
	} `json:"keys"`}
	if err:=v.fetch(ctx,v.cfg.Issuer+"/protocol/openid-connect/certs",&jwks);err!=nil{return err}
	if len(jwks.Keys)>64{return ErrIdentityUnavailable}
	keys:=make(map[string]*rsa.PublicKey)
	for _,k:=range jwks.Keys{
		if k.KTY!="RSA" || k.Use!="sig" || k.Alg!="RS256"{continue}
		if k.KID=="" || len(k.KID)>256 || keys[k.KID]!=nil{return ErrIdentityUnavailable}
		n,err:=base64.RawURLEncoding.DecodeString(k.N)
		e,eerr:=base64.RawURLEncoding.DecodeString(k.E)
		if err!=nil || eerr!=nil || len(e)==0 || len(e)>4 || len(n)>1024{return ErrIdentityUnavailable}
		mod:=new(big.Int).SetBytes(n)
		exponent:=new(big.Int).SetBytes(e).Int64()
		if mod.BitLen()<2048 || mod.BitLen()>8192 || mod.Bit(0)!=1 || exponent<3 || exponent>2147483647 || exponent%2==0{return ErrIdentityUnavailable}
		keys[k.KID]=&rsa.PublicKey{N:mod,E:int(exponent)}
	}
	if len(keys)==0{return ErrIdentityUnavailable}
	v.keys=keys
	v.expires=v.now().Add(cacheTTL)
	return nil
}

func(v *Verifier) key(ctx context.Context,kid string)(*rsa.PublicKey,error){
	v.mu.Lock()
	defer v.mu.Unlock()
	now:=v.now()
	fresh:=now.Before(v.expires)
	if k:=v.keys[kid];fresh && k!=nil{return k,nil}
	if now.Sub(v.lastAttempt)<refreshInterval{
		if !fresh{return nil,ErrIdentityUnavailable}
		return nil,ErrInvalidToken
	}
	if err:=v.refresh(ctx);err!=nil{return nil,err}
	if k:=v.keys[kid];k!=nil{return k,nil}
	return nil,ErrInvalidToken
}

// VerifyAccessToken verifies signature and claims using the established JWT
// library. Neither untrusted roles nor tenant claims are returned.
func(v *Verifier) VerifyAccessToken(ctx context.Context,raw string)(Identity,error){
	if len(raw)==0 || len(raw)>maxToken || strings.Count(raw,".")!=2 || strings.ContainsAny(raw," \t\r\n,"){return Identity{},ErrInvalidToken}
	c:=&claims{}
	parser:=jwt.NewParser(jwt.WithValidMethods([]string{"RS256"}),jwt.WithIssuer(v.cfg.Issuer),
		jwt.WithAudience(v.cfg.Audience),jwt.WithExpirationRequired(),jwt.WithIssuedAt(),
		jwt.WithLeeway(15*time.Second),jwt.WithTimeFunc(v.now),jwt.WithStrictDecoding())
	token,err:=parser.ParseWithClaims(raw,c,func(t *jwt.Token)(any,error){
		typ,ok:=t.Header["typ"].(string)
		if !ok || (typ!="JWT" && typ!="at+jwt"){return nil,ErrInvalidToken}
		for _,h:=range []string{"jku","jwk","x5u","x5c","crit"}{
			if _,ok:=t.Header[h];ok{return nil,ErrInvalidToken}
		}
		// Precheck only for resource control. Trust claims only after verification.
		if c.Issuer!=v.cfg.Issuer || c.Type!="Bearer" || c.AuthorizedParty!=v.cfg.ClientID{return nil,ErrInvalidToken}
		kid,ok:=t.Header["kid"].(string)
		if !ok || kid=="" || len(kid)>256{return nil,ErrInvalidToken}
		return v.key(ctx,kid)
	})
	if err!=nil || token==nil || !token.Valid{
		if errors.Is(err,ErrIdentityUnavailable){return Identity{},ErrIdentityUnavailable}
		return Identity{},ErrInvalidToken
	}
	if c.Type!="Bearer" || c.AuthorizedParty!=v.cfg.ClientID || strings.TrimSpace(c.Subject)=="" ||
		c.IssuedAt==nil || c.ExpiresAt==nil || !c.ExpiresAt.Time.After(c.IssuedAt.Time) ||
		c.ExpiresAt.Time.Sub(c.IssuedAt.Time)>5*time.Minute{return Identity{},ErrInvalidToken}
	return Identity{Issuer:c.Issuer,Subject:c.Subject,ClientID:c.AuthorizedParty,ExpiresAt:c.ExpiresAt.Time},nil
}
