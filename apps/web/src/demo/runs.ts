import {dashboardFixtures,type DemoWorkspace} from './dashboard.ts';
import {makeStudioSample,findStudioDocument} from './studio.ts';
import {freezeFixture} from './freeze-fixture.ts';
export const efforts=['auto','fast','standard','high'] as const;
export type Effort=typeof efforts[number];
export const schemas=freezeFixture([
 {id:'invoice-v1',label:'Invoice sample · v1',kind:'Invoice'},
 {id:'statement-v1',label:'Statement sample · v1',kind:'Statement'},
 {id:'receipt-v1',label:'Receipt sample · v1',kind:'Receipt'},
 {id:'packing-v1',label:'Packing list sample · v1',kind:'Packing list'}
]);
export type RunStatus='queued'|'processing'|'review'|'failed'|'cancelled';
export type RunResult={version:number;fields:Record<string,string|null>;lineItems:readonly {id:string;description:string;value:string}[];unit:string};
export type Run={id:string;documentId:string;schemaId:string;effort:Effort;status:RunStatus;step:number;attempt:number;failSample:boolean;error?:string;result?:RunResult};
export type RunConfig={documentIds:readonly string[];schemaId:string;effort:Effort;failSample:boolean};
export const stages=['Queued','Read sample source','Map sample fields','Validate evidence'] as const;
export function eligibleDocuments(workspace:DemoWorkspace,schemaId:string){
 const schema=schemas.find(s=>s.id===schemaId);
 return dashboardFixtures[workspace].filter(d=>d.kind===schema?.kind&&(d.status==='completed'||d.status==='review'));
}
export function queueRuns(workspace:DemoWorkspace,runs:readonly Run[],config:RunConfig){
 const allowed=new Set(eligibleDocuments(workspace,config.schemaId).map(d=>d.id));
 const ids=[...new Set(config.documentIds)];
 if(!ids.length||ids.some(id=>!allowed.has(id))||!efforts.includes(config.effort))return {runs,error:'Select compatible sample documents and a valid effort.'};
 if(ids.some(id=>runs.some(r=>r.documentId===id&&r.schemaId===config.schemaId&&['queued','processing'].includes(r.status))))return {runs,error:'A selected document already has an active sample run for this schema.'};
 const next=ids.map((documentId,i):Run=>({id:(workspace==='demo-finance'?'FIN':'OPS')+'-RUN-'+String(runs.length+i+1).padStart(3,'0'),documentId,schemaId:config.schemaId,effort:config.effort,status:'queued',step:0,attempt:1,failSample:config.failSample}));
 return {runs:[...next,...runs],error:null};
}
export function changeRun(workspace:DemoWorkspace,runs:readonly Run[],id:string,action:'advance'|'cancel'|'retry'):readonly Run[]{
 const run=runs.find(r=>r.id===id);
 if(!run)return runs;
 const doc=findStudioDocument(run.documentId,workspace);
 if(!doc)return runs;
 let next:Run=run;
 if(action==='cancel'&&['queued','processing'].includes(run.status))next={...run,status:'cancelled'};
 if(action==='retry'&&['failed','cancelled'].includes(run.status)&&!runs.some(r=>r.id!==id&&r.documentId===run.documentId&&r.schemaId===run.schemaId&&['queued','processing'].includes(r.status)))next={...run,status:'queued',step:0,attempt:run.attempt+1,failSample:false,error:undefined};
 if(action==='advance'&&['queued','processing'].includes(run.status)){
  const step=run.step+1;
  if(run.failSample&&step===2)next={...run,step,status:'failed',error:'Illustrative mapping failure. Retry uses a successful sample path.'};
  else if(step<3)next={...run,step,status:'processing'};
  else{
   const sample=makeStudioSample(doc);
   const version=Math.max(0,...runs.filter(r=>r.documentId===run.documentId&&r.schemaId===run.schemaId).map(r=>r.result?.version??0))+1;
   next={...run,step:3,status:'review',result:{version,fields:Object.fromEntries(sample.fields.map(f=>[f.id,f.raw])),lineItems:sample.rows.map(r=>({...r})),unit:sample.unit}};
  }
 }
 return runs.map(r=>r.id===id?next:r);
}
export function initialRuns(workspace:DemoWorkspace):readonly Run[]{
 const schema=schemas[0],docs=eligibleDocuments(workspace,schema.id);
 let runs=queueRuns(workspace,[],{documentIds:docs.slice(0,3).map(d=>d.id),schemaId:schema.id,effort:'standard',failSample:false}).runs;
 const first=runs[0]?.id;
 if(first)for(let i=0;i<3;i++)runs=changeRun(workspace,runs,first,'advance');
 return runs;
}
