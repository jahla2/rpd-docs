import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {sampleRows,defaultMapping,validateImport,parseCents,reconcile,sourceRecords,exportVersions,exportPreview} from '../src/demo/finance-workspace.ts';
describe('finance workspace previews',()=>{
 it('validates mappings, duplicate references, exact decimal and invalid dates',()=>{
 assert.equal(parseCents('200.02'),20002);assert.equal(parseCents('1.005'),null);assert.equal(parseCents('1e3'),null);
 const rows=sampleRows('demo-finance','XLSX');assert.equal(validateImport(rows,defaultMapping).errors.length,0);
 assert.ok(validateImport(rows,{...defaultMapping,amount:0}).errors.length);
 assert.ok(validateImport(sampleRows('demo-finance','CSV'),defaultMapping).errors.some(e=>e.includes('duplicate')));
 assert.ok(validateImport(sampleRows('demo-finance','XLSX',true),defaultMapping).errors.length);
 rows[0][4]='2026-02-30';assert.ok(validateImport(rows,defaultMapping).errors.length);
 assert.ok(sampleRows('demo-operations','CSV').every(r=>r[0].startsWith('OPS-')));
 });
 it('keeps duplicate and currency conflicts, tolerance and unmatched distinct',()=>{
 const s=sourceRecords('demo-finance'),t=validateImport(sampleRows('demo-finance','CSV'),defaultMapping).records;
 assert.deepEqual(reconcile(s,t,2).map(m=>m.status),['Matched exact','Matched tolerance','Conflict','Conflict','Unmatched']);
 assert.equal(reconcile(s,t,0)[1].status,'Conflict');assert.equal(reconcile(s,t,2)[1].difference,-2);assert.equal(reconcile(s,t,100)[3].difference,null);
 assert.equal(reconcile([s[0],{...s[0],id:'duplicate'}],t,0)[0].status,'Conflict');
 assert.throws(()=>reconcile(s,t,-1));
 });
 it('exports only approved workspace-specific immutable versions and selected columns',()=>{
 const [approved,pending]=exportVersions('demo-finance');
 assert.equal(exportPreview('demo-finance',pending.id,['amount'],'CSV'),null);
 assert.equal(exportPreview('demo-operations',approved.id,['amount'],'JSON'),null);
 assert.equal(exportPreview('demo-finance',approved.id,[],'JSON'),null);
 const csv=exportPreview('demo-finance',approved.id,['amount','reference'],'CSV');assert.ok(csv);assert.equal(csv.content,'"amount","reference"\n"100.00","FIN-AP-01"');assert.ok(Object.isFrozen(csv.rows));
 assert.equal(exportPreview('demo-finance',approved.id,['reference'],'XLSX')?.content,null);
 });
});
