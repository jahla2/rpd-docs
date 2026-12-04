import {freezeFixture} from './freeze-fixture.ts';
export type SampleField = {label:string;key:string;value:string;line:number};
export type Sample = {id:string;name:string;heading:string;issuer:string;fields:SampleField[]};
export const samples: Sample[] = [
 {id:'invoice',name:'Invoice',heading:'INVOICE',issuer:'Sample Trading Ltd.',fields:[{label:'Supplier',key:'supplier_name',value:'Sample Trading Ltd.',line:0},{label:'Invoice number',key:'invoice_number',value:'INV-001',line:1},{label:'Invoice date',key:'invoice_date',value:'2026-11-30',line:2},{label:'Currency',key:'currency',value:'USD',line:3},{label:'Total',key:'grand_total',value:'1250.00',line:4}]},
 {id:'statement',name:'Supplier statement',heading:'STATEMENT OF ACCOUNT',issuer:'Sample Supply Co. Ltd.',fields:[{label:'Supplier',key:'supplier_name',value:'Sample Supply Co. Ltd.',line:0},{label:'Statement date',key:'statement_date',value:'2026-11-30',line:1},{label:'Account',key:'account_number',value:'AC-001',line:2},{label:'Currency',key:'currency',value:'NZD',line:3},{label:'Closing balance',key:'closing_balance',value:'513.35',line:4}]},
 {id:'bank',name:'Bank statement',heading:'BANK STATEMENT',issuer:'Example Bank (fictional)',fields:[{label:'Institution',key:'institution_name',value:'Example Bank (fictional)',line:0},{label:'Account',key:'account_number',value:'DEMO-01',line:1},{label:'Period end',key:'period_end',value:'2026-11-30',line:2},{label:'Currency',key:'currency',value:'USD',line:3},{label:'Closing balance',key:'closing_balance',value:'2400.00',line:4}]},
];
export function sampleResult(sample:Sample){return Object.fromEntries(sample.fields.map(f=>[f.key,f.value]))}
export function sampleJson(sample:Sample){return JSON.stringify(sampleResult(sample),null,2)}
export function getSample(id:string){return samples.find(s=>s.id===id)??samples[0]}

freezeFixture(samples);
