import {freezeFixture} from './freeze-fixture.ts';
// Dedicated, fictional invoice preview. Values and evidence share a single fixture.
export const invoiceFields=[
 {key:'supplier_name',label:'Supplier',value:'Sample Trading Ltd.',type:'string'},
 {key:'invoice_number',label:'Invoice number',value:'INV-001',type:'string'},
 {key:'invoice_date',label:'Invoice date',value:'2026-11-30',type:'date'},
 {key:'currency',label:'Currency',value:'USD',type:'string'}
] as const;
export const invoiceItems=[
 {id:'row-1',description:'Safety gloves (pack)',quantity:10,unitPriceCents:2500},
 {id:'row-2',description:'Workshop supplies',quantity:5,unitPriceCents:8000},
 {id:'row-3',description:'Tool kit',quantity:3,unitPriceCents:20000}
] as const;
export type EvidenceId=typeof invoiceFields[number]['key']|typeof invoiceItems[number]['id']|'grand_total';
export function lineTotalCents(item:typeof invoiceItems[number]){return item.quantity*item.unitPriceCents}
export const invoiceTotalCents=invoiceItems.reduce((sum,item)=>sum+lineTotalCents(item),0);
export function decimal(cents:number){return (cents/100).toFixed(2)}
export const invoiceOutput={
 ...Object.fromEntries(invoiceFields.map(field=>[field.key,field.value])),
 line_items:invoiceItems.map(item=>({description:item.description,quantity:item.quantity,unit_price:decimal(item.unitPriceCents),amount:decimal(lineTotalCents(item))})),
 grand_total:decimal(invoiceTotalCents)
};
export const invoiceJson=JSON.stringify(invoiceOutput,null,2);
export const invoiceSchema={
 type:'object',required:['supplier_name','invoice_number','invoice_date','currency','line_items','grand_total'],
 properties:{supplier_name:{type:'string'},invoice_number:{type:'string'},invoice_date:{type:'string',format:'date'},currency:{type:'string'},line_items:{type:'array',items:{type:'object',required:['description','quantity','unit_price','amount'],properties:{description:{type:'string'},quantity:{type:'integer'},unit_price:{type:'string',pattern:'^[0-9]+[.][0-9]{2}$'},amount:{type:'string',pattern:'^[0-9]+[.][0-9]{2}$'}}}},grand_total:{type:'string',pattern:'^[0-9]+[.][0-9]{2}$'}}
} as const;
export function evidenceLabel(id:EvidenceId){return id==='grand_total'?'Grand total':invoiceFields.find(field=>field.key===id)?.label??invoiceItems.find(item=>item.id===id)?.description??''}

freezeFixture(invoiceFields);
freezeFixture(invoiceItems);
freezeFixture(invoiceOutput);
freezeFixture(invoiceSchema);
