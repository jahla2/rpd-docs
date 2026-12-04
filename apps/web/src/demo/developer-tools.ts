import {freezeFixture} from './freeze-fixture.ts';
import {dashboardFixtures,type DemoWorkspace,type DemoStatus} from './dashboard.ts';
const prefix=(w:DemoWorkspace)=>w==='demo-finance'?'FIN':'OPS';
export const readScopes=['document:read','config:read','reconciliation:read'] as const;
export const roleScopes=freezeFixture({READER:[...readScopes],OPERATOR:[...readScopes,'document:write','config:write','reconciliation:write'],REVIEWER:[...readScopes,'review:write'],ADMIN:[...readScopes,'document:write','config:write','reconciliation:write','review:write','admin:keys']});
export type Role=keyof typeof roleScopes;
export type KeyRow={id:string;name:string;role:Role;expiry:string;status:'Active'|'Revoked'|'Expired';generation:number};
export const keyNames=['Read-only integration','Sample ingestion','Review integration'] as const;
export const expiries=['2026-12-31','2027-01-31','2027-03-31'] as const;
export function initialKeys(w:DemoWorkspace):KeyRow[]{return [{id:prefix(w)+'-KEY-001',name:keyNames[0],role:'READER',expiry:expiries[0],status:'Active',generation:1},{id:prefix(w)+'-KEY-002',name:keyNames[1],role:'OPERATOR',expiry:'2026-12-01',status:'Expired',generation:1}]}
export function createKey(w:DemoWorkspace,rows:readonly KeyRow[],name:string,role:Role,expiry:string,confirmed:boolean){
 if(!confirmed||!keyNames.some(n=>n===name)||!Object.hasOwn(roleScopes,role)||!expiries.some(e=>e===expiry)||rows.some(r=>r.name===name&&r.status==='Active'))return rows;
 return [...rows,{id:prefix(w)+'-KEY-'+String(rows.length+1).padStart(3,'0'),name,role,expiry,status:'Active' as const,generation:1}];
}
export function keyAction(rows:readonly KeyRow[],id:string,action:'rotate'|'revoke',confirmed:boolean):readonly KeyRow[]{
 if(!confirmed||!rows.some(r=>r.id===id&&r.status==='Active'))return rows;
 return rows.map(r=>r.id===id?{...r,status:action==='revoke'?'Revoked':r.status,generation:r.generation+(action==='rotate'?1:0)}:r)
}
export const endpoints=freezeFixture(['https://finance.example.invalid/events','https://operations.example.invalid/events']);
export const webhookEvents=freezeFixture(['document.received','sample.extraction.finished','sample.review.required']);
export type Hook={id:string;endpoint:string;events:string[];enabled:boolean};
export type Delivery={id:string;chainId:string;hookId:string;event:string;attempt:number;status:'Simulated success'|'Simulated failure';code:number};
export function initialHooks(w:DemoWorkspace):Hook[]{return [{id:prefix(w)+'-HOOK-001',endpoint:endpoints[w==='demo-finance'?0:1],events:[webhookEvents[0]],enabled:true}]}
export function saveHook(w:DemoWorkspace,hooks:readonly Hook[],endpoint:string,events:readonly string[],confirmed:boolean){
 if(!confirmed||!endpoints.includes(endpoint)||!events.length||new Set(events).size!==events.length||events.some(e=>!webhookEvents.includes(e))||hooks.some(h=>h.endpoint===endpoint))return hooks;
 return [...hooks,{id:prefix(w)+'-HOOK-'+String(hooks.length+1).padStart(3,'0'),endpoint,events:[...events],enabled:true}];
}
export function simulateDelivery(hooks:readonly Hook[],history:readonly Delivery[],hookId:string,event:string,fail:boolean,retryId?:string):readonly Delivery[]{
 const hook=hooks.find(h=>h.id===hookId&&h.enabled);
 if(!hook?.events.includes(event))return history;
 const prior=retryId?history.find(d=>d.id===retryId):undefined;
 if(retryId&&(!prior||prior.hookId!==hookId||prior.event!==event||prior.status!=='Simulated failure'||history.some(d=>d.chainId===prior.chainId&&d.attempt>prior.attempt)))return history;
 const attempt=retryId?prior!.attempt+1:1;
 const id='DEL-'+String(history.length+1).padStart(3,'0');
 return [...history,{id,chainId:prior?.chainId??id,hookId,event,attempt,status:fail?'Simulated failure':'Simulated success',code:fail?503:200}];
}
export const jobStages=['Queued','Read source','Extract','Validate','Await review'] as const;
export type Job={id:string;documentId:string;status:DemoStatus|'cancelled';step:number;attempt:number;events:{attempt:number;message:string;sampleMs:number}[]};
export function initialJobs(w:DemoWorkspace):Job[]{
 const docs=dashboardFixtures[w];return (['queued','processing','failed','review','completed'] as const).flatMap(status=>{
 const doc=docs.find(d=>d.status===status);if(!doc)return [];
 const step=status==='queued'?0:status==='processing'||status==='failed'?2:4;
 return [{id:'JOB-'+doc.id,documentId:doc.id,status,step,attempt:1,events:Array.from({length:step+1},(_,i):Job['events'][number]=>({attempt:1,message:status==='completed'&&i===4?'Finalized sample':jobStages[i],sampleMs:i*250})).concat(status==='failed'?[{attempt:1,message:'Illustrative stage failure',sampleMs:600}]:[])}];
 });
}
export function jobAction(jobs:readonly Job[],id:string,action:'retry'|'cancel'|'advance',confirmed:boolean):readonly Job[]{
 if(!confirmed)return jobs;
 return jobs.map(j=>{
 if(j.id!==id)return j;
 const event=(message:string,attempt=j.attempt,sampleMs=j.events.at(-1)?.sampleMs??0)=>({attempt,message,sampleMs});
 if(action==='retry'&&(j.status==='failed'||j.status==='cancelled'))return {...j,status:'queued',step:0,attempt:j.attempt+1,events:[...j.events,event('Sample retry queued',j.attempt+1,0)]};
 if(action==='cancel'&&(j.status==='queued'||j.status==='processing'))return {...j,status:'cancelled',events:[...j.events,event('Sample cancellation')]};
 if(action==='advance'&&(j.status==='queued'||j.status==='processing')){const step=Math.min(4,j.step+1);return {...j,step,status:step===4?'review':'processing',events:[...j.events,event(jobStages[step],j.attempt,step*250)]}}
 return j;
 });
}
