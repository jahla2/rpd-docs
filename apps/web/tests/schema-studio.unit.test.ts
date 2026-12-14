import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {templateDraft,manualDraft,addField,updateField,removeField,sampleProposal,validateDraft,testDraft,canPublish,saveRevision,diffDraft} from '../src/demo/schema-studio.ts';
describe('schema studio preview',()=>{
 it('projects nested arrays from source without fabricating missing values',()=>{
  for(const workspace of ['demo-finance','demo-operations'] as const)for(const id of ['invoice-v1','statement-v1','receipt-v1','packing-v1']){
   const draft=sampleProposal(templateDraft(id)),test=testDraft(workspace,draft);assert.equal(test.cases.length,2);assert.ok(canPublish(draft,test));assert.ok(test.cases.every(c=>c.output.optional_note===null&&Array.isArray(c.output.line_items)&&c.output.line_items.length===2));
  }
 });
 it('validates duplicate names, missing required evidence, type mismatches and nested removal',()=>{
  let draft=manualDraft('invoice-v1');draft=addField(draft,null);draft=updateField(draft,'f2',{key:'reference'});assert.ok(validateDraft(draft).some(e=>e.includes('Duplicate sibling')));
  draft=updateField(draft,'f2',{key:'missing',required:true});assert.ok(testDraft('demo-finance',draft).cases.every(c=>c.errors.length));
  draft=updateField(draft,'f2',{type:'object',required:false});draft=addField(draft,'f2');draft=updateField(draft,'f3',{source:'total',type:'integer'});assert.ok(testDraft('demo-finance',draft).cases.every(c=>c.errors.length));assert.equal(removeField(draft,'f2').fields.length,1);
 });
 it('requires fresh passing tests and explicit publication and preserves immutable versions',()=>{
  const original=templateDraft('invoice-v1'),test=testDraft('demo-finance',original);assert.equal(saveRevision(original,[],test,false).length,0);
  const v1=saveRevision(original,[],test,true);assert.equal(v1.length,1);assert.ok(Object.isFrozen(v1[0].draft.fields));assert.equal(saveRevision(original,v1,test,true).length,1);
  const next=sampleProposal(original);assert.equal(canPublish(next,test),false);assert.deepEqual(diffDraft(original,next),['Added optional_note']);
  const v2=saveRevision(next,v1,testDraft('demo-finance',next),true);assert.equal(v2.length,2);assert.equal(v2[0].draft.fields.length,8);assert.equal(v2[1].draft.fields.length,9);
 });
});
