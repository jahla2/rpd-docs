import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {workflowTemplate,dryRun,publishWorkflow,validateWorkflow,initialIssues,reviewDecision,concurrentReview} from '../src/demo/workspace-automation.ts';
describe('workspace automation preview',()=>{
 it('keeps unknown, ambiguous, unsupported, mismatched and clean samples behind review',()=>{
 const d=workflowTemplate('invoice');for(const scenario of ['invoice','statement','bank','ambiguous','unknown','mismatch'] as const){const test=dryRun(d,scenario);assert.equal(test.steps.at(-1)?.state,'Blocked pending human review');assert.equal(test.matched,scenario==='invoice'||scenario==='statement')}
 const invalid={...d,routes:{...d.routes,bank_statement:'invoice-v1'}};assert.ok(validateWorkflow(invalid).length);assert.equal(dryRun(invalid,'invoice').valid,false);
 });
 it('requires fresh matched dry run and confirmation for immutable local versions',()=>{
 const d=workflowTemplate('invoice'),test=dryRun(d,'invoice');assert.equal(publishWorkflow(d,[],test,false).length,0);assert.equal(publishWorkflow(d,[],dryRun(d,'unknown'),true).length,0);
 const history=publishWorkflow(d,[],test,true);assert.equal(history.length,1);assert.ok(Object.isFrozen(history[0].draft.routes));const changed={...d,split:true};assert.equal(publishWorkflow(changed,history,test,true),history);assert.equal(publishWorkflow(changed,history,dryRun(changed,'invoice'),true).length,2);
 });
 it('requires matching evidence, reason and current version; rejection is not approval',()=>{
 const issues=initialIssues('demo-finance'),issue=issues[0];assert.ok(initialIssues('demo-operations').every(x=>x.documentId.startsWith('OPS-')));
 assert.ok(reviewDecision(issues,[],issue.id,1,'accept',issue.value,'review').error);
 assert.ok(reviewDecision(issues,[],issue.id,1,'edit',issue.source,' ').error);
 const edit=reviewDecision(issues,[],issue.id,1,'edit',issue.source,'match evidence');assert.equal(edit.error,null);assert.equal(edit.issues[0].status,'pending');assert.equal(issues[0].version,1);
 const conflict=concurrentReview(edit.issues,edit.history,issue.id);assert.ok(reviewDecision(conflict.issues,conflict.history,issue.id,2,'accept',issue.source,'checked').error);
 const accepted=reviewDecision(conflict.issues,conflict.history,issue.id,3,'accept',issue.source,'checked');assert.equal(accepted.issues[0].status,'accepted');assert.equal(accepted.history.length,3);
 const rejected=reviewDecision(issues,[],issue.id,1,'reject',issue.value,'unresolved');assert.equal(rejected.issues[0].status,'rejected');
 });
});
