import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {eligibleDocuments,queueRuns,changeRun,initialRuns,type RunConfig} from '../src/demo/runs.ts';
describe('local extraction runs',()=>{
 it('blocks incompatible or cross-workspace documents and duplicate active jobs',()=>{
  const id=eligibleDocuments('demo-finance','invoice-v1')[0].id;const config:RunConfig={documentIds:[id],schemaId:'invoice-v1',effort:'auto',failSample:false};
  assert.ok(queueRuns('demo-operations',[],config).error);assert.ok(queueRuns('demo-finance',[],{...config,schemaId:'receipt-v1'}).error);
  const result=queueRuns('demo-finance',[],config);assert.equal(result.error,null);assert.ok(queueRuns('demo-finance',result.runs,config).error);
 });
 it('guards progress, failure, retry, cancellation and immutable result versions',()=>{
  const id=eligibleDocuments('demo-finance','invoice-v1')[0].id;const config:RunConfig={documentIds:[id],schemaId:'invoice-v1',effort:'high',failSample:true};
  let runs=queueRuns('demo-finance',[],config).runs;const runId=runs[0].id;
  runs=changeRun('demo-finance',runs,runId,'advance');runs=changeRun('demo-finance',runs,runId,'advance');assert.equal(runs[0].status,'failed');assert.equal(runs[0].result,undefined);
  runs=changeRun('demo-finance',runs,runId,'retry');assert.equal(runs[0].attempt,2);assert.equal(runs[0].step,0);
  runs=changeRun('demo-finance',runs,runId,'cancel');assert.equal(runs[0].status,'cancelled');assert.equal(changeRun('demo-finance',runs,runId,'advance')[0].status,'cancelled');
  runs=changeRun('demo-finance',runs,runId,'retry');for(let i=0;i<3;i++)runs=changeRun('demo-finance',runs,runId,'advance');assert.equal(runs[0].status,'review');assert.equal(runs[0].result?.version,1);assert.equal(runs[0].result?.fields.optional_note,null);
  runs=queueRuns('demo-finance',runs,{...config,failSample:false}).runs;const second=runs[0].id;for(let i=0;i<3;i++)runs=changeRun('demo-finance',runs,second,'advance');assert.equal(runs[0].result?.version,2);assert.equal(runs[1].result?.version,1);
 });
 it('initial sessions are isolated',()=>{
  for(const workspace of ['demo-finance','demo-operations'] as const){const a=initialRuns(workspace),b=initialRuns(workspace);assert.deepEqual(a,b);assert.notEqual(a,b);assert.ok(a.every(r=>r.documentId.startsWith(workspace==='demo-finance'?'FIN-':'OPS-')));assert.ok(a.some(r=>r.result?.version===1))}
 });
});
