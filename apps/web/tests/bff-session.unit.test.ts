import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {LocalSessions,randomId} from '../src/security/local-session.ts';
import {identityTransport,customerPreviewOrigin} from '../src/security/local-config.ts';
describe('local BFF sessions',()=>{
 const token={access:'synthetic-access',refresh:'synthetic-refresh',expires:100000};
 it('binds state and realm, rejects replay and expires flows',()=>{
   let now=0;const s=new LocalSessions(()=>now);const f=s.begin('customer');
   assert.equal(s.consume('platform',f.id,f.state),null);assert.equal(s.consume('customer',f.id,randomId()),null);
   assert.equal(s.consume('customer',f.id,f.state)?.nonce,f.nonce);assert.equal(s.consume('customer',f.id,f.state),null);
   const expired=s.begin('customer');now=300000;assert.equal(s.consume('customer',expired.id,expired.state),null);
 });
 it('isolates realms, never returns tokens in views and atomically consumes refresh',()=>{
   const s=new LocalSessions(()=>0),id=s.create('customer','subject',token,100,1000),v=s.view('customer',id)!;
   assert.equal(s.view('platform',id),null);assert.equal(s.view('customer','fake'),null);
   assert.equal(Object.hasOwn(v,'tokens'),false);assert.equal(Object.hasOwn(v,'sealed'),false);
   assert.equal(s.take('customer',id,randomId()),null);
   assert.deepEqual(s.take('customer',id,v.csrf)?.tokens,token);assert.equal(s.take('customer',id,v.csrf),null);
 });
 it('returns only unexpired server access tokens for the correct realm',()=>{
   let now=0;const s=new LocalSessions(()=>now),id=s.create('customer','subject',{...token,expires:10},100,200);
   assert.equal(s.accessToken('customer',id),token.access);assert.equal(s.accessToken('platform',id),null);
   now=10;assert.equal(s.accessToken('customer',id),null);s.revoke('customer',id);assert.equal(s.accessToken('customer',id),null);
 });
 it('rotates sessions, enforces idle/absolute expiry and revocation',()=>{
   let now=0;const s=new LocalSessions(()=>now),first=s.create('customer','subject',token,100,200);
   const second=s.create('customer','subject',token,100,200,first);assert.notEqual(first,second);assert.equal(s.view('customer',first),null);
   now=100;assert.equal(s.view('customer',second),null);
   const third=s.create('customer','subject',token,500,200);now=200;assert.equal(s.view('customer',third),null);
   const fourth=s.create('platform','subject',token,100,400);s.revoke('customer',fourth);assert.ok(s.view('platform',fourth));s.revoke('platform',fourth);assert.equal(s.view('platform',fourth),null);
 });
});

describe('unified synthetic identity transport',()=>{
 it('changes only fixed backchannel endpoints and preserves non-unified mode',()=>{
   const keys=['RPD_LOCAL_BFF','RPD_CONNECTED_PREVIEW','RPD_UNIFIED_DEV'] as const;
   const previous=keys.map(k=>process.env[k]);
   const endpoint='http://127.0.0.1:8180/realms/rpd-customers/protocol/openid-connect/token';
   try{
     for(const k of keys)delete process.env[k];
     assert.equal(identityTransport(endpoint),endpoint);
     assert.equal(customerPreviewOrigin(),'http://127.0.0.1:8182');
     for(const k of keys)process.env[k]='synthetic';
     assert.equal(identityTransport(endpoint),'http://keycloak:8080/realms/rpd-customers/protocol/openid-connect/token');
     assert.equal(identityTransport('http://127.0.0.1:8180/realms/rpd-platform/.well-known/openid-configuration'),'http://keycloak:8080/realms/rpd-platform/.well-known/openid-configuration');
     assert.equal(customerPreviewOrigin(),'http://customer-preview:8182');
     for(const url of ['https://example.invalid/certs',endpoint+'?redirect=x',endpoint+'#x',endpoint.replace('customers','master'),endpoint.replace('token','auth'),endpoint.replace('127.0.0.1','localhost')])assert.throws(()=>identityTransport(url));
   }finally{keys.forEach((k,i)=>{if(previous[i]===undefined)delete process.env[k];else process.env[k]=previous[i];});}
 });
});
