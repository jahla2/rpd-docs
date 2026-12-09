import {freezeFixture} from './freeze-fixture.ts';
// Fictional two-document comparison. No live procurement or approval.
export type OrderLine={supplier:string;order:string;sku:string;currency:string;quantity:number;unitCents:number};
export type ProcurementCase={id:string;label:string;po:OrderLine;invoice:OrderLine;invoiceFile:string};
const order:OrderLine={supplier:'SAMPLE-01',order:'PO-101',sku:'GLOVE-PACK',currency:'USD',quantity:10,unitCents:2500};
export const procurementCases:readonly ProcurementCase[]=[
 {id:'aligned',label:'Aligned invoice',po:order,invoice:{...order},invoiceFile:'sample-invoice-101.pdf'},
 {id:'quantity',label:'Quantity discrepancy',po:order,invoice:{...order,quantity:12},invoiceFile:'sample-invoice-102.pdf'},
 {id:'price',label:'Unit price discrepancy',po:order,invoice:{...order,unitCents:2800},invoiceFile:'sample-invoice-103.pdf'},
 {id:'identity',label:'Different purchase order',po:order,invoice:{...order,order:'PO-999'},invoiceFile:'sample-invoice-104.pdf'}
];
export function compareOrder(po:OrderLine,invoice:OrderLine){
 const issues:string[]=[];
 for(const [key,label] of [['supplier','Supplier'],['order','Purchase order reference'],['sku','Item code'],['currency','Currency']] as const){
  if(!po[key].trim()||po[key]!==invoice[key])issues.push(label+' mismatch');
 }
 const valid=(line:OrderLine)=>Number.isSafeInteger(line.quantity)&&line.quantity>0&&Number.isSafeInteger(line.unitCents)&&line.unitCents>=0&&Number.isSafeInteger(line.quantity*line.unitCents);
 const validAmounts=valid(po)&&valid(invoice);
 if(!validAmounts)issues.push('Invalid quantity or price');
 if(po.quantity!==invoice.quantity)issues.push('Quantity mismatch');
 if(po.unitCents!==invoice.unitCents)issues.push('Unit price mismatch');
 const difference=validAmounts&&po.currency===invoice.currency?invoice.quantity*invoice.unitCents-po.quantity*po.unitCents:null;
 return {issues,difference,aligned:issues.length===0};
}

freezeFixture(procurementCases);
