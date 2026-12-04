import {freezeFixture} from './freeze-fixture.ts';
// Deterministic, in-memory workflow policy preview. No real jobs or files.
export type WorkflowConfig={split:boolean;requireApproval:boolean;output:'json'|'csv'};
export type WorkflowVersion={number:number;config:Readonly<WorkflowConfig>};
export type Scenario='clean'|'mismatch'|'unknown';
export type StageStatus='Passed'|'Skipped'|'Blocked'|'Waiting'|'Preview ready';
export type Stage={id:string;label:string;status:StageStatus;detail:string};
export type WorkflowRun={version:number;scenario:Scenario;stages:readonly Stage[];outcome:'ready'|'awaiting_approval'|'blocked';output:WorkflowConfig['output'];approved:boolean};
export const defaultConfig:Readonly<WorkflowConfig>=Object.freeze({split:false,requireApproval:true,output:'json'});
export const scenarios=[{id:'clean',label:'Recognized invoice — source matched'},{id:'mismatch',label:'Invoice — source mismatch'},{id:'unknown',label:'Unknown document'}] as const;
export function sameConfig(a:Readonly<WorkflowConfig>,b:Readonly<WorkflowConfig>){return a.split===b.split&&a.requireApproval===b.requireApproval&&a.output===b.output}
export function initialVersions():WorkflowVersion[]{return [{number:1,config:Object.freeze({...defaultConfig})}]}
export function saveVersion(versions:readonly WorkflowVersion[],draft:WorkflowConfig):WorkflowVersion[]{
 const latest=versions.at(-1);if(latest&&sameConfig(latest.config,draft))return [...versions];
 return [...versions,{number:(latest?.number??0)+1,config:Object.freeze({...draft})}];
}
export function simulateWorkflow(version:WorkflowVersion,scenario:Scenario,approved=false):WorkflowRun{
 const config=version.config;
 const known=scenario!=='unknown',valid=scenario==='clean';
 const approval=valid&&config.requireApproval&&approved;
 const ready=valid&&(!config.requireApproval||approval);
 const outcome=ready?'ready':valid?'awaiting_approval':'blocked';
 const stages:Stage[]=[
 {id:'intake',label:'Document intake',status:'Passed',detail:'Fixed fictional input selected.'},
 {id:'split',label:'Split and organize',status:config.split?'Passed':'Skipped',detail:config.split?'Illustrative organization stage enabled.':'Optional organization stage disabled.'},
 {id:'classification',label:'Classify document',status:known?'Passed':'Blocked',detail:known?'Known invoice class.':'Unknown class; route to manual review.'},
 {id:'extraction',label:'Extract fields and tables',status:known?'Passed':'Skipped',detail:known?'Precomputed sample extraction.':'No unsupported extraction.'},
 {id:'validation',label:'Validate source evidence',status:!known?'Skipped':valid?'Passed':'Blocked',detail:!known?'Classification must resolve first.':valid?'All sample values match source.':'Source mismatch; correction required, even if arithmetic balances.'},
 {id:'review',label:'Human review gate',status:!valid?'Blocked':!config.requireApproval?'Skipped':approval?'Passed':'Waiting',detail:!valid?'Manual review required; cannot approve unresolved exceptions.':!config.requireApproval?'Optional approval disabled for clean documents.':approval?'Local approval recorded for this simulation.':'Awaiting local approval.'},
 {id:'delivery',label:'Delivery preview',status:ready?'Preview ready':'Blocked',detail:ready?config.output.toUpperCase()+' format preview ready; nothing sent.':'Delivery blocked until all required gates pass.'}
 ];
 return {version:version.number,scenario,stages,outcome,output:config.output,approved:approval};
}
export function approveWorkflow(run:WorkflowRun,version:WorkflowVersion):WorkflowRun{
 if(run.version!==version.number||run.outcome!=='awaiting_approval'||run.scenario!=='clean'||!version.config.requireApproval)return run;
 return simulateWorkflow(version,run.scenario,true);
}

freezeFixture(scenarios);
