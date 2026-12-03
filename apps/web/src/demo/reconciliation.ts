import {freezeFixture} from './freeze-fixture.ts';
// Fixed synthetic financial records; exact-key matching is an illustrative policy.
import {invoiceTotalCents,decimal} from './extraction.ts';
export type FinancialKey={supplier:string;reference:string;currency:string};
export type SourceRecord=FinancialKey&{id:string;kind:'Invoice'|'Supplier statement';file:string;page:number;sourceCents:number;extractedCents:number};
export type ErpRecord=FinancialKey&{id:string;amountCents:number};
export const sampleSources:readonly SourceRecord[]=[
 {id:'source-1',kind:'Invoice',file:'sample-invoice.pdf',page:1,supplier:'SAMPLE-01',reference:'INV-001',currency:'USD',sourceCents:invoiceTotalCents,extractedCents:invoiceTotalCents},
 {id:'source-2',kind:'Supplier statement',file:'sample-statement.pdf',page:1,supplier:'SAMPLE-01',reference:'INV-002',currency:'USD',sourceCents:50000,extractedCents:52000},
 {id:'source-3',kind:'Supplier statement',file:'sample-statement.pdf',page:2,supplier:'SAMPLE-01',reference:'INV-003',currency:'USD',sourceCents:17500,extractedCents:17500}
];
export const sampleErp:readonly ErpRecord[]=[
 {id:'erp-1',supplier:'SAMPLE-01',reference:'INV-001',currency:'USD',amountCents:invoiceTotalCents},
 {id:'erp-2',supplier:'SAMPLE-01',reference:'INV-002',currency:'USD',amountCents:50000},
 {id:'erp-4',supplier:'SAMPLE-01',reference:'INV-004',currency:'USD',amountCents:30000}
];
export const supplementalSource:SourceRecord={id:'source-4',kind:'Invoice',file:'supplemental-invoice.pdf',page:1,supplier:'SAMPLE-01',reference:'INV-004',currency:'USD',sourceCents:30000,extractedCents:30000};
export const supplementalErp:ErpRecord={id:'erp-3',supplier:'SAMPLE-01',reference:'INV-003',currency:'USD',amountCents:17500};
export type MatchStatus='matched'|'mismatch'|'missing_erp'|'missing_source'|'ambiguous';
export type MatchRow={key:string;identity:FinancialKey;sources:readonly SourceRecord[];erp:readonly ErpRecord[];status:MatchStatus;differenceCents:number|null};
export const statusLabels:Record<MatchStatus,string>={matched:'Matched',mismatch:'Amount mismatch',missing_erp:'Missing ERP record',missing_source:'Missing source document',ambiguous:'Ambiguous key'};
export function financialKey(record:FinancialKey){return JSON.stringify([record.supplier,record.reference,record.currency])}
export function matchRecords(sources:readonly SourceRecord[],erp:readonly ErpRecord[]):MatchRow[]{
 const identities=new Map<string,FinancialKey>();
 for(const record of [...sources,...erp])identities.set(financialKey(record),{supplier:record.supplier,reference:record.reference,currency:record.currency});
 return [...identities].map(([key,identity])=>{
  const s=sources.filter(record=>financialKey(record)===key),e=erp.filter(record=>financialKey(record)===key);
  let status:MatchStatus;let differenceCents:number|null=null;
  if(s.length>1||e.length>1)status='ambiguous';
  else if(!s.length)status='missing_source';
  else if(!e.length)status='missing_erp';
  else{differenceCents=s[0].extractedCents-e[0].amountCents;status=Number.isSafeInteger(s[0].extractedCents)&&Number.isSafeInteger(s[0].sourceCents)&&Number.isSafeInteger(e[0].amountCents)&&differenceCents===0&&s[0].extractedCents===s[0].sourceCents?'matched':'mismatch'}
  return {key,identity,sources:s,erp:e,status,differenceCents};
 });
}
export type ReconState={sources:readonly SourceRecord[];erp:readonly ErpRecord[];imported:boolean;approved:boolean;history:readonly string[]};
export function initialRecon():ReconState{return {sources:sampleSources.map(s=>({...s})),erp:[],imported:false,approved:false,history:[]}}
export function loadErp(state:ReconState):ReconState{if(state.imported||state.approved)return state;return {...state,imported:true,erp:sampleErp.map(e=>({...e})),history:[...state.history,'Loaded fictional ERP dataset (3 records).']}}
export function addMissingErp(state:ReconState):ReconState{if(!state.imported||state.approved||state.erp.some(e=>e.id===supplementalErp.id))return state;return {...state,erp:[...state.erp,{...supplementalErp}],history:[...state.history,'Loaded supplemental ERP record INV-003.']}}
export function addMissingSource(state:ReconState):ReconState{if(!state.imported||state.approved||state.sources.some(s=>s.id===supplementalSource.id))return state;return {...state,sources:[...state.sources,{...supplementalSource}],history:[...state.history,'Loaded supplemental source INV-004.']}}
export function correctSource(state:ReconState,id:string):ReconState{
 if(!state.imported||state.approved)return state;
 const record=state.sources.find(s=>s.id===id);if(!record||record.extractedCents===record.sourceCents)return state;
 return {...state,sources:state.sources.map(s=>s.id===id?{...s,extractedCents:s.sourceCents}:s),history:[...state.history,record.reference+': '+decimal(record.extractedCents)+' → '+decimal(record.sourceCents)+' (source evidence).']};
}
export function canApprove(state:ReconState){const rows=matchRecords(state.sources,state.erp);return state.imported&&rows.length>0&&rows.every(r=>r.status==='matched')}
export function approveRecon(state:ReconState):ReconState{return state.approved||!canApprove(state)?state:{...state,approved:true,history:[...state.history,'Local reconciliation approved.']}}
export function exportPreview(state:ReconState):string|null{
 if(!state.approved||!canApprove(state))return null;
 const header='supplier,reference,currency,source_amount,erp_amount,source_file,source_page,erp_record_id';
 const csv=(value:string|number)=>'"'+String(value).replaceAll('"','""')+'"';
 return [header,...matchRecords(state.sources,state.erp).map(r=>[r.identity.supplier,r.identity.reference,r.identity.currency,decimal(r.sources[0].sourceCents),decimal(r.erp[0].amountCents),r.sources[0].file,r.sources[0].page,r.erp[0].id].map(csv).join(','))].join('\n');
}

freezeFixture(sampleSources);
freezeFixture(sampleErp);
freezeFixture(supplementalSource);
freezeFixture(supplementalErp);
freezeFixture(statusLabels);
