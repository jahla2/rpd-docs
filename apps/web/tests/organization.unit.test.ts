import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {initialRules,classifySample,correctClass,validateRules} from '../src/demo/classify-workspace.ts';
import {getClassificationSample} from '../src/demo/classification.ts';
import {packetDocuments,makePacket,suggestedRanges,validateRanges,organize,movePage,lineageValid} from '../src/demo/page-organization.ts';
describe('classification and page organization',()=>{
 it('routes unknown, ambiguous and unconfigured custom matches conservatively',()=>{
  const rules=initialRules();assert.equal(classifySample(getClassificationSample('invoice'),rules).classId,'invoice');assert.equal(classifySample(getClassificationSample('ambiguous'),rules).route,'Manual review');assert.equal(classifySample(getClassificationSample('unknown'),rules).classId,'unknown');
  rules.push({id:'custom',name:'Purchase order',description:'Sample',markers:['PURCHASE ORDER','PO number:'],schema:null});assert.equal(classifySample(getClassificationSample('purchase-order'),rules).route,'Manual review');assert.equal(classifySample(getClassificationSample('purchase-order'),rules).classId,'custom');
  rules[0].markers=['TAX INVOICE','TAX INVOICE'];assert.ok(validateRules(rules).length);assert.equal(classifySample(getClassificationSample('invoice'),rules).classId,'unknown');
 });
 it('requires reason and distinct class for local audit',()=>{const rules=initialRules();assert.equal(correctClass('invoice','invoice','unknown',' ',rules,[]).length,0);const history=correctClass('invoice','invoice','unknown','Conflicting source',rules,[]);assert.equal(history.length,1);assert.equal(history[0].reason,'Conflicting source');assert.equal(correctClass('invoice','unknown','unknown','same',rules,history),history)});
 it('preserves exact page lineage with split and reordered merge and rejects invalid plans',()=>{
  for(const workspace of ['demo-finance','demo-operations'] as const){const ids=packetDocuments(workspace).slice(0,2).map(d=>d.id),pages=makePacket(workspace,ids),ranges=suggestedRanges(pages),order=pages.map(p=>p.id);assert.ok(Object.isFrozen(pages));assert.ok(lineageValid(pages,organize(pages,'split',ranges,order).groups));const moved=movePage(order,0,1);const merged=organize(pages,'merge','',moved);assert.equal(merged.groups[0].pages[0].id,order[1]);assert.ok(lineageValid(pages,merged.groups));assert.ok(organize(pages,'merge','',[...order.slice(1),order[1]]).error);assert.ok(validateRanges('1-2, 2-'+pages.length,pages.length).error);assert.ok(validateRanges('2-'+pages.length,pages.length).error);assert.equal(makePacket(workspace,[ids[0],ids[0]]).length,0)}
  assert.equal(makePacket('demo-operations',packetDocuments('demo-finance').map(d=>d.id)).length,0);
 });
});
