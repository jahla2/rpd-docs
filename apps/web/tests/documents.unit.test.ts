import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {initialDocuments,sampleBatch,batchReason,addSampleBatch,changeDocument,filterDocuments} from '../src/demo/documents.ts';
describe('synthetic document session',()=>{
 it('isolates workspaces and matches original snapshot',()=>{
  const a=initialDocuments('demo-finance'),b=initialDocuments('demo-operations');
  assert.ok(a.every(r=>r.id.startsWith('FIN-')));assert.ok(b.every(r=>r.id.startsWith('OPS-')));
  a[0].name='changed';assert.notEqual(initialDocuments('demo-finance')[0].name,'changed');
 });
 it('blocks duplicates unsupported metadata and oversize samples, with idempotent additions',()=>{
  const rows=initialDocuments('demo-finance'),items=sampleBatch('demo-finance');
  assert.deepEqual(items.map(i=>batchReason(i,rows)),['Ready','Ready','Duplicate sample source','Unsupported sample format','Exceeds illustrative 10 MB limit']);
  const result=addSampleBatch('demo-finance',rows,items.map(i=>i.key));assert.equal(result.added,2);assert.equal(result.blocked,3);assert.equal(result.rows.length,rows.length+2);
  const repeat=addSampleBatch('demo-finance',result.rows,['invoice','receipt']);assert.equal(repeat.added,0);assert.equal(repeat.blocked,2);
 });
 it('only permits valid local transitions and never changes the frozen source',()=>{
  let rows=addSampleBatch('demo-finance',initialDocuments('demo-finance'),['invoice']).rows;const id=rows[0].id;
  rows=changeDocument(rows,id,'advance');assert.equal(rows[0].status,'processing');assert.equal(rows[0].progress,45);
  rows=changeDocument(rows,id,'cancel');assert.equal(rows[0].status,'cancelled');
  assert.deepEqual(changeDocument(rows,id,'advance'),rows);
  rows=changeDocument(rows,id,'reprocess');assert.equal(rows[0].attempt,2);assert.equal(rows[0].status,'queued');
  rows=changeDocument(changeDocument(rows,id,'advance'),id,'advance');assert.equal(rows[0].status,'review');assert.equal(rows[0].progress,100);
  assert.ok(filterDocuments(rows,id,'review','Invoice').some(r=>r.id===id));assert.equal(filterDocuments(rows,'missing','all','all').length,0);
 });
});
