'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Card} from '@/components/ui/primitives';
import {Icon,type IconName} from '@/components/ui/Icon';
import {Button,Select} from '@/components/ui/controls';
import {FormField} from '@/components/ui/FormField';
import {DataTable,type Column} from '@/components/ui/DataTable';
import {Skeleton,StatePanel,StatusBadge} from '@/components/ui/states';
import {summarizeDashboard,dashboardStatuses,type DateRange,type DemoDocument} from '@/demo/dashboard';
import {useDemoWorkspace} from './WorkspaceContext';
type Scenario='ready'|'loading'|'empty'|'error'|'permission'|'offline';
type Job=ReturnType<typeof summarizeDashboard>['jobs'][number];
const labels={completed:'Completed',review:'Review required',processing:'Processing',queued:'Queued',failed:'Failed'} as const;
const docColumns:Column<DemoDocument>[]=[
 {id:'name',label:'Document',cell:d=><><strong>{d.name}</strong><p>{d.id}</p></>},
 {id:'kind',label:'Type',cell:d=>d.kind},{id:'status',label:'Status',cell:d=><StatusBadge status={d.status}/>},{id:'date',label:'Sample date',cell:d=>d.day}
];
const jobColumns:Column<Job>[]=[
 {id:'id',label:'Job',cell:j=>j.id},{id:'doc',label:'Document',cell:j=>j.document},{id:'stage',label:'Stage',cell:j=>j.stage},{id:'status',label:'Status',cell:j=><StatusBadge status={j.status}/>}
];
const states={empty:['No sample documents','This example represents an empty workspace. No activity or usage is inferred.'],error:['Sample dashboard unavailable','This deliberately simulated error does not contact a server.'],permission:['Sample access restricted','This example illustrates a permission state. No real authorization is evaluated.'],offline:['Sample offline state','No live connection is attempted. This is a local illustration.']} as const;
export function DashboardOverview(){
 const workspace=useDemoWorkspace();
 const [range,setRange]=useState<DateRange>(7);
 const [scenario,setScenario]=useState<Scenario>('ready');
 const data=summarizeDashboard(workspace,range);
 const kpis=[{label:'Documents',value:data.total,icon:'documents',tone:'neutral'},{label:'Completed',value:data.counts.completed,icon:'review',tone:'success'},{label:'Review required',value:data.counts.review,icon:'reviews',tone:'warning'},{label:'Processing',value:data.counts.processing,icon:'jobs',tone:'primary'}] satisfies readonly {label:string;value:number;icon:IconName;tone:string}[];
 const max=Math.max(1,...data.series.map(d=>d.count));
 return <div className="dashboard-overview">
 <div className="dashboard-toolbar"><div className="dashboard-period"><p className="workspace-context-label">Illustrative data only</p><p>Fixed sample period: <span className="dashboard-period-date">{data.start} — {data.end}</span></p></div><div className="dashboard-filters"><FormField id="dashboard-range" label="Sample date range"><Select value={range} onChange={e=>setRange(e.target.value==='30'?30:7)}><option value="7">Last 7 sample days</option><option value="30">Last 30 sample days</option></Select></FormField><FormField id="dashboard-scenario" label="Preview state"><Select value={scenario} onChange={e=>setScenario(e.target.value as Scenario)}><option value="ready">Sample activity</option><option value="loading">Loading</option><option value="empty">Empty</option><option value="error">Error</option><option value="permission">Permission</option><option value="offline">Offline</option></Select></FormField></div></div>
 {scenario==='loading'?<><Skeleton label="Loading sample dashboard" variant="metrics"/><Button variant="secondary" onClick={()=>setScenario('ready')}>Restore sample activity</Button></>:scenario!=='ready'?<StatePanel kind={scenario==='offline'?'offline':scenario==='error'?'error':scenario==='permission'?'permission':'empty'} title={states[scenario][0]} description={states[scenario][1]} action={<Button onClick={()=>setScenario('ready')}>Restore sample activity</Button>}/>:<>
 <section className="dashboard-kpis" aria-label="Sample document metrics">{kpis.map(({label,value,icon,tone})=><article className="card dashboard-kpi" data-tone={tone} key={label}><div className="dashboard-kpi-heading"><h2>{label}</h2><Icon name={icon}/></div><strong data-metric={label}>{value}</strong></article>)}</section>
 <div className="dashboard-grid"><Card title="Document volume"><p>Documents per sample day, grouped by received date.</p><div className="dashboard-chart" aria-hidden="true">{data.series.map(point=><div className="dashboard-chart-column" key={point.day}><div className="dashboard-chart-plot"><div className="dashboard-chart-bar" style={{height:(point.count/max*100)+'%'}}/></div><span>{point.day.slice(8)}</span></div>)}</div><p className="dashboard-chart-caption">{data.start} — {data.end}</p><details className="dashboard-chart-data"><summary>View chart data</summary><DataTable caption="Daily sample document counts" rows={data.series} columns={[{id:'day',label:'Date',cell:d=>d.day},{id:'count',label:'Documents',numeric:true,cell:d=>d.count}]} rowKey={d=>d.day}/></details></Card>
 <Card title="Status breakdown"><p>All document states in this sample period.</p><ul className="dashboard-breakdown">{dashboardStatuses.map(status=><li key={status}><div><span>{labels[status]}</span><strong>{data.counts[status]}</strong></div><div className="dashboard-track" aria-hidden="true"><div className={'dashboard-fill dashboard-fill-'+status} style={{width:(data.total?data.counts[status]/data.total*100:0)+'%'}}/></div></li>)}</ul></Card>
 <Card title="Sample usage"><strong className="dashboard-usage-value">{data.pages} pages</strong><p>Total pages associated with the selected synthetic documents. No credits are charged; pricing and quotas are not calculated.</p><Link href="/app/billing">Usage &amp; Billing preview</Link></Card>
 <Card title="Quick actions"><p>Explore local module previews. No server action is executed.</p><div className="dashboard-quick-actions"><Link className="button button-primary" href="/app/documents">Documents &amp; upload preview</Link><Link className="button button-secondary" href="/app/schemas">Create schema preview</Link><Link className="button button-secondary" href="/app/reviews">Review exceptions preview</Link><Link className="button button-secondary" href="/app/reconciliation">Reconciliation preview</Link></div></Card></div>
 <Card title="Recent documents"><DataTable caption="Recent synthetic documents" columns={docColumns} rows={data.recent} rowKey={d=>d.id}/><div className="actions"><Link className="button button-secondary" href="/app/documents">View Documents</Link></div></Card>
 <Card title="Recent jobs"><DataTable caption="Recent synthetic jobs" columns={jobColumns} rows={data.jobs} rowKey={j=>j.id}/><div className="actions"><Link className="button button-secondary" href="/app/jobs">View Activity &amp; Jobs</Link></div></Card>
 </>}
 </div>
}
