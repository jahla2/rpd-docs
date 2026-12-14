import {it} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {smokeEvidence as e} from '../src/features/marketing/resources/benchmark-evidence.ts';
it('checks displayed synthetic corpus denominators and matching values against fixture sources',()=>{
 const fixture=JSON.parse(readFileSync(new URL('../../../benchmarks/fixtures/golden_smoke.json',import.meta.url),'utf8')) as {documents:{expected_fields:Record<string,string>;actual_fields:Record<string,string>;expected_line_items:Record<string,string>[];actual_line_items:Record<string,string>[]}[];reconciliation:{expected_matches:string[][];actual_matches:string[][]}};
 assert.equal(fixture.documents.length,e.documentCount);
 let fields=0,fieldCorrect=0,cells=0,cellCorrect=0;
 const normalize=(v:string|undefined)=>(v??'').trim().replace(/\s+/g,' ').toLowerCase();
 for(const d of fixture.documents){
  for(const [key,value] of Object.entries(d.expected_fields)){fields++;if(normalize(value)===normalize(d.actual_fields[key]))fieldCorrect++}
  for(const [index,row] of d.expected_line_items.entries())for(const [key,value] of Object.entries(row)){cells++;if(normalize(value)===normalize(d.actual_line_items[index]?.[key]))cellCorrect++}
 }
 assert.deepEqual({correct:fieldCorrect,total:fields},e.fields);assert.deepEqual({correct:cellCorrect,total:cells},e.cells);
 assert.deepEqual(fixture.reconciliation.expected_matches,fixture.reconciliation.actual_matches);assert.equal(e.reconciliationF1,1);
 const corpus=readFileSync(new URL('../../../benchmarks/fixtures/classification_smoke.jsonl',import.meta.url),'utf8').trim().split(/\r?\n/);assert.equal(corpus.length,e.classificationCount);
});
