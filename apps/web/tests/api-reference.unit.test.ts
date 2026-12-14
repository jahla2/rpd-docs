import {it} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {endpoints,examples,permissionFor} from '../src/features/marketing/developers/api-reference.ts';
it('keeps documented method/path pairs in exact parity with the Go router',()=>{
 const source=readFileSync(new URL('../../api/internal/httpapi/server.go',import.meta.url),'utf8');
 const actual=Array.from(source.matchAll(/mux\.HandleFunc\("([^"]+)"/g),m=>m[1]);
 assert.equal(new Set(endpoints).size,endpoints.length);
 assert.deepEqual([...endpoints].sort(),actual.sort());
 for(const example of examples)assert.ok(endpoints.some(route=>route===example.route),example.route);
});
it('documents read, write and special permissions without advertising proposed routes',()=>{
 assert.equal(permissionFor('POST /api/v1/documents'),'document:write');
 assert.equal(permissionFor('GET /api/v1/jobs/{id}/events'),'document:read');
 assert.equal(permissionFor('POST /api/v1/documents/{id}/corrections'),'review:write');
 assert.equal(permissionFor('POST /api/v1/reconciliation-runs/{id}/matches/{matchId}/approve'),'review:write');
 assert.equal(permissionFor('POST /api/v1/datasets/{id}/import'),'config:write');
 assert.equal(permissionFor('GET /api/v1/exports/{id}/download'),'reconciliation:read');
 assert.equal(permissionFor('GET /api/v1/admin/api-keys'),'admin:keys');
 assert.equal(permissionFor('GET /health/ready'),'Public health check');
 for(const route of endpoints)assert.notEqual(permissionFor(route),'Verify permission');
 assert.ok(examples.every(example=>example.request.includes('localhost:8080')&&example.request.includes('$RPD_API_KEY')));
});
