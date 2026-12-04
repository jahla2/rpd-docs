import {dashboardFixtures,type DemoWorkspace} from './dashboard.ts';
import {roleScopes,type Role} from './developer-tools.ts';
import {freezeFixture} from './freeze-fixture.ts';
const prefix=(w:DemoWorkspace)=>w==='demo-finance'?'FIN':'OPS';
export const plans=freezeFixture([{id:'sandbox',name:'Sandbox example',quota:300},{id:'team',name:'Team example',quota:1000}]);
export type UsageEntry={id:string;documentId:string;day:string;pages:number;operation:'parse'|'extract';units:number};
export function usageLedger(w:DemoWorkspace):readonly UsageEntry[]{
 return freezeFixture(dashboardFixtures[w].filter(d=>d.status==='completed'||d.status==='review').flatMap(d=>(['parse','extract'] as const).map(operation=>({id:d.id+':'+operation,documentId:d.id,day:d.day,pages:d.pages,operation,units:d.pages*(operation==='parse'?1:2)}))));
}
export function usageSummary(rows:readonly UsageEntry[],planId:string){
 const quota=plans.find(p=>p.id===planId)?.quota??0;
 const unique=[...new Map(rows.map(r=>[r.id,r])).values()],used=unique.reduce((sum,r)=>sum+r.units,0);
 return {used,quota,remaining:Math.max(0,quota-used),over:Math.max(0,used-quota),parse:unique.filter(r=>r.operation==='parse').reduce((s,r)=>s+r.units,0),extract:unique.filter(r=>r.operation==='extract').reduce((s,r)=>s+r.units,0)};
}
export function estimateUnits(pages:number,effort:'standard'|'high'){return Number.isSafeInteger(pages)&&pages>=1&&pages<=1000?pages*(effort==='high'?5:3):null}
export type Member={id:string;name:string;role:Role;status:'Active'|'Invited'|'Removed'};
export const inviteNames=['Sample analyst','Sample reviewer'] as const;
export function initialMembers(w:DemoWorkspace):readonly Member[]{return [{id:prefix(w)+'-MEM-001',name:'Demo administrator',role:'ADMIN',status:'Active'},{id:prefix(w)+'-MEM-002',name:'Demo operator',role:'OPERATOR',status:'Active'},{id:prefix(w)+'-MEM-003',name:'Demo reader',role:'READER',status:'Active'}]}
export type Audit={id:number;action:string;target:string;before:string;after:string;reason:string};
export function appendAudit(history:readonly Audit[],action:string,target:string,before:string,after:string,reason:string):readonly Audit[]{return [...history,freezeFixture({id:history.length+1,action,target,before,after,reason:reason.trim()})]}
export function inviteMember(w:DemoWorkspace,rows:readonly Member[],name:string,role:Role,confirmed:boolean,actor:Role){
 if(actor!=='ADMIN'||!confirmed||!inviteNames.some(n=>n===name)||!Object.hasOwn(roleScopes,role)||rows.some(r=>r.name===name&&r.status!=='Removed'))return rows;
 return [...rows,{id:prefix(w)+'-MEM-'+String(rows.length+1).padStart(3,'0'),name,role,status:'Invited' as const}];
}
export function changeMember(rows:readonly Member[],id:string,action:'role'|'remove'|'activate',role:Role,confirmed:boolean,actor:Role):readonly Member[]{
 const member=rows.find(r=>r.id===id);
 if(actor!=='ADMIN'||!confirmed||!member||member.status==='Removed'||!Object.hasOwn(roleScopes,role))return rows;
 if(action==='activate'&&member.status!=='Invited')return rows;
 if(action==='role'&&member.role===role)return rows;
 if(member.status==='Active'&&member.role==='ADMIN'&&(action==='remove'||action==='role'&&role!=='ADMIN')&&rows.filter(r=>r.status==='Active'&&r.role==='ADMIN').length===1)return rows;
 return rows.map(r=>r.id===id?{...r,role:action==='role'?role:r.role,status:action==='remove'?'Removed':action==='activate'?'Active':r.status}:r);
}
export type Settings={displayName:string;timezone:string;retention:string;model:string;environment:string};
export const timezones=['UTC','Asia/Manila','Pacific/Auckland'] as const;
export const retentionOptions=['Unconfigured','30-day proposal','90-day proposal'] as const;
export const modelOptions=['Unconfigured','Local OCR proposal','Selective model fallback proposal'] as const;
export function initialSettings(w:DemoWorkspace):Settings{return {displayName:w==='demo-finance'?'Demo Finance':'Demo Operations',timezone:'UTC',retention:'Unconfigured',model:'Unconfigured',environment:'Development preview'}}
export function saveSettings(current:Settings,draft:Settings,confirmed:boolean,actor:Role,reason:string):Settings{
 if(actor!=='ADMIN'||!confirmed||!reason.trim()||draft.displayName!==current.displayName||draft.environment!==current.environment||!timezones.some(t=>t===draft.timezone)||!retentionOptions.some(t=>t===draft.retention)||!modelOptions.some(t=>t===draft.model)||JSON.stringify(current)===JSON.stringify(draft))return current;
 return {...draft};
}
