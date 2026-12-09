import {dashboardFixtures,type DemoDocument,type DemoWorkspace} from './dashboard.ts';
import {freezeFixture} from './freeze-fixture.ts';
export type DocumentStatus=DemoDocument['status']|'cancelled';
export type DocumentRow=Omit<DemoDocument,'status'>&{status:DocumentStatus;progress:number;attempt:number;error?:string;source:string};
export type BatchItem={key:string;name:string;kind:string;pages:number;mime:string;bytes:number;source:string;valid:boolean};
export function initialDocuments(workspace:DemoWorkspace):DocumentRow[]{
 return dashboardFixtures[workspace].map(d=>({...d,progress:d.status==='completed'||d.status==='review'?100:d.status==='processing'?45:d.status==='failed'?25:0,attempt:1,error:d.status==='failed'?'Fictional processing failure':undefined,source:d.id})).sort((a,b)=>b.day.localeCompare(a.day)||b.id.localeCompare(a.id));
}
export function sampleBatch(workspace:DemoWorkspace):readonly BatchItem[]{
 const existing=dashboardFixtures[workspace][0];
 return freezeFixture([
 {key:'invoice',name:'Batch sample invoice.pdf',kind:'Invoice',pages:2,mime:'application/pdf',bytes:128000,source:'batch-invoice',valid:true},
 {key:'receipt',name:'Batch sample receipt.png',kind:'Receipt',pages:1,mime:'image/png',bytes:64000,source:'batch-receipt',valid:true},
 {key:'duplicate',name:existing.name,kind:existing.kind,pages:existing.pages,mime:'application/pdf',bytes:64000,source:existing.id,valid:true},
 {key:'unsupported',name:'Sample unsupported.exe',kind:'Unknown',pages:0,mime:'application/octet-stream',bytes:24000,source:'batch-unsupported',valid:false},
 {key:'large',name:'Sample over demo limit.pdf',kind:'Invoice',pages:6,mime:'application/pdf',bytes:12000000,source:'batch-large',valid:false}
 ]);
}
export function batchReason(item:BatchItem,rows:readonly DocumentRow[]):string{
 if(item.bytes>10000000)return 'Exceeds illustrative 10 MB limit';
 if(!item.valid||!['application/pdf','image/png'].includes(item.mime))return 'Unsupported sample format';
 if(rows.some(row=>row.source===item.source))return 'Duplicate sample source';
 return 'Ready';
}
export function addSampleBatch(workspace:DemoWorkspace,rows:readonly DocumentRow[],keys:readonly string[]){
 const next=[...rows];let added=0;let blocked=0;
 for(const item of sampleBatch(workspace).filter(i=>keys.includes(i.key))){
  if(batchReason(item,next)!=='Ready'){blocked++;continue}
  next.unshift({id:(workspace==='demo-finance'?'FIN':'OPS')+'-BATCH-'+item.key.toUpperCase(),name:item.name,kind:item.kind,pages:item.pages,day:'2026-12-03',status:'queued',progress:0,attempt:1,source:item.source});added++;
 }
 return {rows:next,added,blocked};
}
export function changeDocument(rows:readonly DocumentRow[],id:string,action:'advance'|'cancel'|'reprocess'):DocumentRow[]{
 return rows.map(row=>{
  if(row.id!==id)return row;
  if(action==='cancel'&&(row.status==='queued'||row.status==='processing'))return {...row,status:'cancelled'};
  if(action==='reprocess'&&['completed','review','failed','cancelled'].includes(row.status))return {...row,status:'queued',progress:0,attempt:row.attempt+1,error:undefined};
  if(action==='advance'&&row.status==='queued')return {...row,status:'processing',progress:45};
  if(action==='advance'&&row.status==='processing')return {...row,status:'review',progress:100};
  return row;
 });
}
export function filterDocuments(rows:readonly DocumentRow[],query:string,status:string,kind:string){
 const term=query.trim().toLowerCase();
 return rows.filter(row=>(!term||(row.name+' '+row.id).toLowerCase().includes(term))&&(status==='all'||row.status===status)&&(kind==='all'||row.kind===kind));
}
