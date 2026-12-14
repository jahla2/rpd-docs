import {freezeFixture} from './freeze-fixture.ts';
import {dashboardFixtures,type DemoWorkspace} from './dashboard.ts';
import {makeStudioSample} from './studio.ts';
import {schemas} from './runs.ts';
import {getClassificationSample} from './classification.ts';
import {classifySample,initialRules} from './classify-workspace.ts';
export type RouteClass='invoice'|'supplier_statement'|'bank_statement';
export const routeClasses=['invoice','supplier_statement','bank_statement'] as const;
export type WorkflowDraft={name:string;split:boolean;routes:Record<RouteClass,string>;destination:'review'|'export'|'reconcile';format:'json'|'csv'};
export type WorkflowVersion={version:number;draft:WorkflowDraft};
export type WorkflowScenario='invoice'|'statement'|'bank'|'ambiguous'|'unknown'|'mismatch';
export const workflowScenarios=['invoice','statement','bank','ambiguous','unknown','mismatch'] as const;
export function workflowTemplate(id:string):WorkflowDraft{return {name:id==='statement'?'Statement review':'Invoice processing',split:id==='statement',routes:{invoice:'invoice-v1',supplier_statement:'statement-v1',bank_statement:''},destination:'review',format:'json'}}
export function validateWorkflow(d:WorkflowDraft){
 const errors:string[]=[];
 if(!d.name.trim())errors.push('Workflow name is required.');
 for(const key of routeClasses){const value=d.routes[key];if(value&&!(key==='invoice'&&value==='invoice-v1'||key==='supplier_statement'&&value==='statement-v1'))errors.push('Unsupported schema mapping: '+key)}
 if(!Object.values(d.routes).some(Boolean))errors.push('Configure at least one supported sample route.');
 return errors;
}
export function dryRun(d:WorkflowDraft,scenario:WorkflowScenario){
 const classified=classifySample(getClassificationSample(scenario==='mismatch'?'invoice':scenario),initialRules());
 const mapped=routeClasses.includes(classified.classId as RouteClass)?d.routes[classified.classId as RouteClass]:'';
 const schema=schemas.find(s=>s.id===mapped);
 const valid=validateWorkflow(d).length===0;
 const known=valid&&Boolean(schema),matched=known&&scenario!=='mismatch';
 const outcome=!valid?'Invalid draft':!known?'Manual review: class or schema unresolved':!matched?'Manual review: evidence mismatch':'Awaiting human review';
 const steps=[
 {label:'Document intake',state:'Sample selected'},
 {label:'Split / organize',state:d.split?'Preview only':'Skipped'},
 {label:'Classify',state:classified.label},
 {label:'Route to schema',state:known?schema!.label:'Blocked'},
 {label:'Extract',state:known?'Fixed sample projection':'Skipped'},
 {label:'Validate evidence',state:!known?'Skipped':matched?'Sample evidence matched':'Mismatch'},
 {label:'Human review',state:outcome},
 {label:'Delivery / reconciliation',state:'Blocked pending human review'}
 ];
 return {signature:JSON.stringify(d),scenario,outcome,steps,valid,matched};
}
export type DryRun=ReturnType<typeof dryRun>;
export function publishWorkflow(d:WorkflowDraft,history:readonly WorkflowVersion[],test:DryRun|null,confirmed:boolean){
 if(!confirmed||!test||test.signature!==JSON.stringify(d)||!test.valid||!test.matched||validateWorkflow(d).length||history.at(-1)&&JSON.stringify(history.at(-1)!.draft)===JSON.stringify(d))return history;
 return [...history,freezeFixture({version:(history.at(-1)?.version??0)+1,draft:structuredClone(d)})];
}
export type Issue={id:string;documentId:string;name:string;fieldId:string;label:string;source:string|null;page:number|null;bbox:string;value:string|null;severity:'high'|'medium';assignee:string;status:'pending'|'accepted'|'rejected';version:number};
export type ReviewEvent={issueId:string;action:'accept'|'reject'|'edit'|'concurrent';before:string|null;after:string|null;reason:string;version:number};
export function initialIssues(workspace:DemoWorkspace):Issue[]{
 return dashboardFixtures[workspace].filter(d=>d.status==='completed'||d.status==='review').slice(0,4).flatMap((doc,i)=>{
 const sample=makeStudioSample(doc),field=sample.fields.find(f=>f.id===(i%2?'total':'reference'))!,evidence=sample.evidence.find(e=>e.id===field.id);
 return [{id:doc.id+'-ISSUE',documentId:doc.id,name:doc.name,fieldId:field.id,label:field.label,source:field.raw,page:field.page,bbox:evidence?[evidence.x,evidence.y,evidence.width,evidence.height].join(', '):'Unavailable',value:i%2?'999.00':'UNVERIFIED',severity:i%2?'high':'medium',assignee:i%2?'Demo reviewer':'Unassigned',status:'pending',version:1} as Issue];
 });
}
export function reviewDecision(issues:readonly Issue[],history:readonly ReviewEvent[],id:string,base:number,action:'accept'|'reject'|'edit',draft:string|null,reason:string){
 const issue=issues.find(x=>x.id===id);
 const fail=(error:string)=>({issues,history,error});
 if(!issue||issue.status!=='pending')return fail('Issue is no longer pending.');
 if(issue.version!==base)return fail('Version conflict. Reload latest issue before saving.');
 if(!reason.trim())return fail('A review reason is required.');
 if(action==='accept'&&(issue.source===null||issue.value!==issue.source))return fail('Resolve source mismatch before accepting.');
 if(action==='edit'&&(issue.source===null||draft!==issue.source||draft===issue.value))return fail('Correction must match available source evidence and change the value.');
 const next:Issue={...issue,value:action==='edit'?draft:issue.value,status:action==='accept'?'accepted':action==='reject'?'rejected':'pending',version:issue.version+1};
 return {issues:issues.map(x=>x.id===id?next:x),history:[...history,{issueId:id,action,before:issue.value,after:next.value,reason:reason.trim(),version:next.version}],error:null};
}
export function concurrentReview(issues:readonly Issue[],history:readonly ReviewEvent[],id:string){
 const issue=issues.find(x=>x.id===id);if(!issue||issue.status!=='pending')return {issues,history};
 const next={...issue,version:issue.version+1};
 const event:ReviewEvent={issueId:id,action:'concurrent',before:issue.value,after:issue.value,reason:'Fictional concurrent revision',version:next.version};
 return {issues:issues.map(x=>x.id===id?next:x),history:[...history,event]};
}
