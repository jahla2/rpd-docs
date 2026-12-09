import {freezeFixture} from './freeze-fixture.ts';
export type DemoWorkspace='demo-finance'|'demo-operations';
export type DateRange=7|30;
export type DemoStatus='completed'|'review'|'processing'|'queued'|'failed';
export type DemoDocument={id:string;name:string;kind:string;day:string;pages:number;status:DemoStatus};
export const dashboardStatuses=['completed','review','processing','queued','failed'] as const;
export const demoWorkspaces=['demo-finance','demo-operations'] as const;
export const sampleEnd='2026-12-03';
const kinds=['Invoice','Statement','Receipt','Packing list'] as const;
function days(count:DateRange){return Array.from({length:count},(_,i)=>new Date(Date.UTC(2026,11,3-count+1+i)).toISOString().slice(0,10))}
function makeDocuments(workspace:DemoWorkspace):DemoDocument[]{
 const offset=workspace==='demo-finance'?0:1;
 return days(30).flatMap((day,i)=>Array.from({length:1+(i+offset)%4},(_,j)=>{
  const n=i*4+j+1,kind=kinds[(i+j+offset)%kinds.length];
  const status:DemoStatus=i<23?'completed':dashboardStatuses[(i+j+offset)%dashboardStatuses.length];
  return {id:(offset?'OPS':'FIN')+'-'+String(n).padStart(3,'0'),name:'Sample '+kind.toLowerCase()+' '+String(n).padStart(3,'0')+'.pdf',kind,day,pages:1+(n+offset)%5,status};
 }));
}
export const dashboardFixtures=freezeFixture({'demo-finance':makeDocuments('demo-finance'),'demo-operations':makeDocuments('demo-operations')});
export function summarizeDashboard(workspace:DemoWorkspace,range:DateRange){
 const dates=days(range),included=new Set(dates);
 const documents=dashboardFixtures[workspace].filter(doc=>included.has(doc.day)).map(doc=>({...doc}));
 const counts:Record<DemoStatus,number>={completed:0,review:0,processing:0,queued:0,failed:0};
 for(const doc of documents)counts[doc.status]++;
 const series=dates.map(day=>({day,count:documents.filter(doc=>doc.day===day).length}));
 const recent=[...documents].sort((a,b)=>b.day.localeCompare(a.day)||b.id.localeCompare(a.id));
 const jobs=recent.map(doc=>({id:'JOB-'+doc.id,document:doc.id,day:doc.day,status:doc.status,stage:doc.status==='completed'?'Finalized':doc.status==='review'?'Validation':doc.status==='processing'?'Extraction':doc.status==='failed'?'Sample failure':'Waiting'}));
 return {total:documents.length,counts,series,pages:documents.reduce((sum,doc)=>sum+doc.pages,0),recent:recent.slice(0,5),jobs:jobs.slice(0,5),start:dates[0],end:sampleEnd};
}
