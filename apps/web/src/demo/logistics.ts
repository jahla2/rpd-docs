import {freezeFixture} from './freeze-fixture.ts';
// Fictional single-line packing list / delivery receipt comparison.
export type ShipmentLine={shipment:string;order:string;sku:string;unit:string;quantity:number};
export type DeliveryLine=ShipmentLine&{damaged:number};
export type LogisticsCase={id:string;label:string;receipt:DeliveryLine|null;file:string|null};
export const packingLine:ShipmentLine={shipment:'SHIP-201',order:'PO-201',sku:'BOX-FILTER',unit:'boxes',quantity:20};
export const logisticsCases:readonly LogisticsCase[]=[
 {id:'complete',label:'Complete delivery',receipt:{...packingLine,damaged:0},file:'sample-receipt-201.pdf'},
 {id:'short',label:'Short delivery',receipt:{...packingLine,quantity:17,damaged:0},file:'sample-receipt-202.pdf'},
 {id:'damage',label:'Damaged items',receipt:{...packingLine,damaged:2},file:'sample-receipt-203.pdf'},
 {id:'identity',label:'Different shipment',receipt:{...packingLine,shipment:'SHIP-999',damaged:0},file:'sample-receipt-204.pdf'},
 {id:'missing',label:'Missing receipt',receipt:null,file:null}
];
export function compareDelivery(expected:ShipmentLine,receipt:DeliveryLine|null){
 if(!receipt)return {issues:['Missing delivery receipt'],difference:null,usable:null,aligned:false};
 const issues:string[]=[];
 for(const [key,label] of [['shipment','Shipment reference'],['order','Order reference'],['sku','Item code'],['unit','Unit of measure']] as const){
  if(!expected[key].trim()||expected[key]!==receipt[key])issues.push(label+' mismatch');
 }
 const identityMatches=issues.length===0;
 const valid=Number.isSafeInteger(expected.quantity)&&expected.quantity>0&&Number.isSafeInteger(receipt.quantity)&&receipt.quantity>=0&&Number.isSafeInteger(receipt.damaged)&&receipt.damaged>=0&&receipt.damaged<=receipt.quantity;
 if(!valid)issues.push('Invalid quantity or damage count');
 if(valid&&identityMatches){
  if(receipt.quantity<expected.quantity)issues.push('Short delivery');
  if(receipt.quantity>expected.quantity)issues.push('Excess delivery');
  if(receipt.damaged>0)issues.push('Damaged items');
 }
 return {issues,difference:valid&&identityMatches?receipt.quantity-expected.quantity:null,usable:valid&&identityMatches?receipt.quantity-receipt.damaged:null,aligned:issues.length===0};
}
freezeFixture(packingLine);
freezeFixture(logisticsCases);
