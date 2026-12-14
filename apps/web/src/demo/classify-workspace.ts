import {classificationSamples,type ClassificationSample} from './classification.ts';
import {freezeFixture} from './freeze-fixture.ts';
export type ClassRule={id:string;name:string;description:string;markers:string[];schema:string|null};
export const baseRules=freezeFixture([
 {id:'invoice',name:'Invoice',description:'Invoice and invoice reference',markers:['TAX INVOICE','Invoice number:'],schema:'invoice-v1'},
 {id:'supplier_statement',name:'Supplier statement',description:'Statement and supplier account',markers:['STATEMENT OF ACCOUNT','Supplier account:'],schema:'statement-v1'},
 {id:'bank_statement',name:'Bank statement',description:'Bank heading and bank account',markers:['BANK STATEMENT','Bank account:'],schema:null}
] satisfies ClassRule[]);
export function initialRules():ClassRule[]{return structuredClone(baseRules)}
export function validateRules(rules:readonly ClassRule[]){
 const errors:string[]=[];
 for(const r of rules){if(!r.name.trim())errors.push('Class name is required.');if(rules.filter(x=>x.name.trim().toLowerCase()===r.name.trim().toLowerCase()).length>1)errors.push('Duplicate class name: '+r.name);
 if(r.markers.length!==2||r.markers.some(m=>!m.trim())||new Set(r.markers.map(m=>m.trim().toLowerCase())).size!==2)errors.push('Two distinct nonempty markers required for '+r.name);}
 return [...new Set(errors)];
}
export function classifySample(sample:ClassificationSample,rules:readonly ClassRule[]){
 const errors=validateRules(rules);
 const matches=errors.length?[]:rules.filter(r=>r.markers.every(marker=>sample.lines.some(line=>line.text.toLowerCase().startsWith(marker.trim().toLowerCase()))));
 const evidence=sample.lines.filter(line=>matches.some(r=>r.markers.some(m=>line.text.toLowerCase().startsWith(m.trim().toLowerCase()))));
 const matched=matches.length===1?matches[0]:null;
 return {classId:matched?.id??'unknown',label:matched?.name??'Unknown document',route:matched?.schema?'Schema preview: '+matched.schema:'Manual review',reason:errors.length?'Invalid rule configuration':matches.length>1?'Conflicting class indicators':matches.length===0?'No complete rule matched':'Both distinct markers matched',evidence,matchedIds:matches.map(r=>r.id),errors};
}
export type Correction={sampleId:string;from:string;to:string;reason:string};
export function correctClass(sampleId:string,from:string,to:string,reason:string,rules:readonly ClassRule[],history:readonly Correction[]){
 if(!classificationSamples.some(s=>s.id===sampleId)||!reason.trim()||from===to||!(to==='unknown'||rules.some(r=>r.id===to)))return history;
 return [...history,{sampleId,from,to,reason:reason.trim()}];
}
