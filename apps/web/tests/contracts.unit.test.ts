import {it} from 'node:test';
import assert from 'node:assert/strict';
import {contractFields,initialContract,fieldStatus,contractIssues,correctContract} from '../src/demo/contracts.ts';
it('flags discrepancies and missing clauses, then corrects only from evidence',()=>{
 const initial=initialContract();assert.deepEqual(contractIssues(initial).map(f=>f.id),['payment','renewal']);
 const corrected=correctContract(initial,'payment');assert.equal(corrected.payment,'30 days');assert.equal(initial.payment,'60 days');
 assert.deepEqual(contractIssues(corrected).map(f=>f.id),['renewal']);
 for(const id of ['renewal','unknown','payment'])assert.equal(correctContract(corrected,id),corrected);
 assert.equal(fieldStatus(contractFields[5],'90 days'),'missing');
});
it('freezes shared contract evidence and isolates sessions',()=>{
 assert.ok(Object.isFrozen(contractFields));assert.ok(Object.isFrozen(contractFields[0]));
 const a=initialContract(),b=initialContract();a.payment='10 days';assert.equal(b.payment,'60 days');
 assert.equal(contractFields[4].extracted,'60 days');assert.equal(fieldStatus(contractFields[4],undefined),'mismatch');
});
