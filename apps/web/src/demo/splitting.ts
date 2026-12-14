import {freezeFixture} from './freeze-fixture.ts';
// Fictional source pages only. No PDF bytes are loaded, generated or modified.
export type SourcePage={id:string;source:string;page:number;packetPage:number;kind:string;heading:string;lines:readonly string[]};
export const sourcePages:readonly SourcePage[]=[
 {id:'inv-1',source:'sample-invoice.pdf',page:1,packetPage:1,kind:'Invoice',heading:'TAX INVOICE',lines:['Invoice INV-001','Sample Trading Ltd.','Amount due: USD 1,250.00']},
 {id:'inv-2',source:'sample-invoice.pdf',page:2,packetPage:2,kind:'Invoice',heading:'INVOICE · DETAILS',lines:['Safety gloves: 250.00','Workshop supplies: 400.00','Tool kit: 600.00']},
 {id:'stmt-1',source:'sample-statement.pdf',page:1,packetPage:3,kind:'Supplier statement',heading:'STATEMENT OF ACCOUNT',lines:['Account AC-001','Closing balance: NZD 513.35','As at 2026-11-30']},
 {id:'stmt-2',source:'sample-statement.pdf',page:2,packetPage:4,kind:'Supplier statement',heading:'STATEMENT · DETAILS',lines:['Opening balance: 400.00','Charges: 113.35','Closing balance: 513.35']}
];
export type OutputGroup={name:string;pages:readonly SourcePage[]};
export const defaultBoundaries:readonly number[]=[2];
export const sourceNames=['sample-invoice.pdf','sample-statement.pdf'] as const;
export function toggleBoundary(boundaries:readonly number[],after:number):number[]{if(!Number.isInteger(after)||after<1||after>=sourcePages.length)return [...boundaries];return boundaries.includes(after)?boundaries.filter(n=>n!==after):[...boundaries,after].sort((a,b)=>a-b)}
export function splitPreview(boundaries:readonly number[]):OutputGroup[]{
 const cuts=[...new Set(boundaries.filter(n=>Number.isInteger(n)&&n>0&&n<sourcePages.length))].sort((a,b)=>a-b);
 const ends=[...cuts,sourcePages.length];let start=0;
 return ends.map((end,index)=>{const pages=sourcePages.slice(start,end);start=end;return {name:'Part '+(index+1),pages}});
}
export function mergePreview(order:readonly string[]):OutputGroup[]{
 return [{name:'Merged document',pages:order.flatMap(name=>sourcePages.filter(page=>page.source===name))}];
}
export function validateLineage(groups:readonly OutputGroup[]){
 const counts=new Map<string,number>();
 for(const group of groups)for(const page of group.pages)counts.set(page.id,(counts.get(page.id)??0)+1);
 const expected=new Set(sourcePages.map(page=>page.id));
 const missing=sourcePages.filter(page=>!counts.has(page.id)).map(page=>page.id);
 const duplicates=[...counts].filter(([,count])=>count>1).map(([id])=>id);
 const unexpected=[...counts.keys()].filter(id=>!expected.has(id));
 const empty=groups.some(group=>group.pages.length===0);
 return {valid:groups.length>0&&!empty&&missing.length===0&&duplicates.length===0&&unexpected.length===0,missing,duplicates,unexpected,empty,pageCount:groups.reduce((n,group)=>n+group.pages.length,0)};
}
export function moveSource(order:readonly string[],index:number,direction:-1|1):string[]{
 const next=index+direction;if(!Number.isInteger(index)||index<0||index>=order.length||next<0||next>=order.length)return [...order];
 const copy=[...order];[copy[index],copy[next]]=[copy[next],copy[index]];return copy;
}

freezeFixture(sourcePages);
freezeFixture(defaultBoundaries);
freezeFixture(sourceNames);
