import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {findStudioDocument,studioId,makeStudioSample,initialStudio,validateStudio,saveStudio} from '../src/demo/studio.ts';
import {dashboardFixtures} from '../src/demo/dashboard.ts';
describe('Studio synthetic evidence and review',()=>{
 it('only resolves registered originals and isolates selected workspace',()=>{
  assert.equal(studioId('/app/documents/FIN-001'),'FIN-001');assert.equal(studioId('/app/documents/unknown'),null);
  assert.equal(findStudioDocument('FIN-001','demo-operations'),undefined);assert.equal(findStudioDocument('FIN-BATCH-INVOICE'),undefined);
 });
 it('derives source boxes from same immutable field/cell records on valid pages',()=>{
  for(const doc of [...dashboardFixtures['demo-finance'],...dashboardFixtures['demo-operations']]){
   const sample=makeStudioSample(doc);assert.ok(Object.isFrozen(sample.evidence));
   for(const e of sample.evidence){assert.ok(e.page>=1&&e.page<=doc.pages);assert.ok(e.x>=0&&e.y>=0&&e.x+e.width<=400&&e.y+e.height<=560)}
   for(const field of sample.fields)if(field.raw!==null)assert.ok(sample.evidence.some(e=>e.id===field.id&&e.text.endsWith(field.raw!)));
   assert.equal(sample.evidence.some(e=>e.id==='optional_note'),false);
  }
 });
 it('blocks mismatches, missing reason, stale revisions and unavailable results; copies saved values',()=>{
  const sample=makeStudioSample(dashboardFixtures['demo-finance'][0]),v=initialStudio(sample);
  const draft={...v.values,reference:sample.fields[0].raw};assert.equal(validateStudio(sample,v.values).length,1);assert.equal(validateStudio(sample,draft).length,0);
  assert.ok(saveStudio(sample,[v],1,v.values,'fix').error);assert.ok(saveStudio(sample,[v],1,draft,' ').error);
  const result=saveStudio(sample,[v],1,draft,'source checked');assert.equal(result.error,null);assert.equal(result.versions.length,2);assert.equal(result.versions[1].values.optional_note,null);
  assert.ok(saveStudio(sample,result.versions,1,draft,'stale').error);draft.reference='changed';assert.notEqual(result.versions[1].values.reference,draft.reference);
  const pending=makeStudioSample(dashboardFixtures['demo-finance'].find(d=>d.status==='queued')!);assert.ok(saveStudio(pending,[initialStudio(pending)],1,draft,'fix').error);
 });
});
