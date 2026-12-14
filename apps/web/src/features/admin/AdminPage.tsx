'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Icon,type IconName} from '@/components/ui/Icon';
import {Button,Input,Select} from '@/components/ui/controls';
import {DataTable,type Column} from '@/components/ui/DataTable';
import {Skeleton,StatePanel} from '@/components/ui/states';
import {adminDestinations,type AdminPath} from './navigation';
import {adminFixtures,adminMetrics,filterAdminRecords,type AdminRecord} from './fixtures';
const positive=['Active','Healthy','Completed'];
function AdminStatus({value}:{value:string}){return <span className={'admin-status '+(positive.includes(value)?'admin-status-positive':value==='Failed'||value==='Denied'||value==='Suspended'?'admin-status-critical':value==='Review required'||value==='Degraded'?'admin-status-warning':'')}>{value}</span>}
function Overview(){
 const m=adminMetrics();
 const metrics:readonly {label:string;value:string;note:string;icon:IconName}[]=[{label:'Total tenants',value:String(m.tenants),note:'Fictional organizations',icon:'datasets'},{label:'Active tenants',value:String(m.active),note:'Sample lifecycle state',icon:'members'},{label:'Pending & active jobs',value:String(m.jobs),note:'Synthetic queue metadata',icon:'jobs'},{label:'Healthy services',value:m.healthy+' / '+m.services,note:'Illustrative health',icon:'overview'}];
 return <>
  <section className="admin-metrics" aria-label="Sample platform metrics">{metrics.map(item=><article className="admin-panel admin-metric" key={item.label}><div><h2>{item.label}</h2><Icon name={item.icon}/></div><strong>{item.value}</strong><p>{item.note}</p></article>)}</section>
  <div className="admin-overview-grid">
   <section className="admin-panel"><div className="admin-panel-title"><h2>Processing queues</h2><Link href="/admin/jobs">View queues <Icon name="arrowRight" size="small"/></Link></div><p>Illustrative job distribution by processing stage.</p><div className="admin-bars">{adminFixtures['/admin/jobs'].records.map(row=><div key={row.id}><div className="admin-bar-label"><span>{row.name}</span><strong>{row.quantity}</strong></div><div className="admin-bar-track" aria-hidden="true"><span style={{width:((row.quantity??0)/18*100)+'%'}}/></div></div>)}</div></section>
   <section className="admin-panel"><div className="admin-panel-title"><h2>Service health</h2><Link href="/admin/health">View health <Icon name="arrowRight" size="small"/></Link></div><p>Sample statuses, not live telemetry.</p><div className="admin-service-list">{adminFixtures['/admin/health'].records.map(row=><div key={row.id}><span>{row.name}</span><AdminStatus value={row.status}/></div>)}</div></section>
  </div>
  <section className="admin-panel"><div className="admin-panel-title"><h2>Tenant overview</h2><Link href="/admin/tenants">View tenants <Icon name="arrowRight" size="small"/></Link></div><DataTable caption="Sample tenant overview" rows={adminFixtures['/admin/tenants'].records} rowKey={r=>r.id} columns={[{id:'name',label:'Tenant',cell:r=>r.name},{id:'plan',label:'Plan concept',cell:r=>r.context},{id:'status',label:'Status',cell:r=><AdminStatus value={r.status}/>},{id:'quantity',label:'Sample documents',numeric:true,cell:r=>r.quantity}]}/></section>
 </>;
}
function Registry({path}:{path:Exclude<AdminPath,'/admin'>}){
 const config=adminFixtures[path];const [query,setQuery]=useState(''),[status,setStatus]=useState('All statuses'),[scenario,setScenario]=useState('ready'),[selected,setSelected]=useState<string|null>(null);
 const rows=filterAdminRecords(config.records,query,status);const detail=rows.find(r=>r.id===selected);
 function reset(){setQuery('');setStatus('All statuses');setScenario('ready');setSelected(null)}
 const columns:Column<AdminRecord>[]=[{id:'id',label:'Reference',cell:r=>r.id},{id:'name',label:config.labels[0],cell:r=>r.name},{id:'context',label:config.labels[1],cell:r=>r.context},{id:'status',label:'Status',cell:r=><AdminStatus value={r.status}/>},...(config.quantityLabel?[{id:'quantity',label:config.quantityLabel,numeric:true,cell:(r:AdminRecord)=>r.quantity??'—'}]:[]),{id:'detail',label:config.labels[2],cell:r=>r.detail},{id:'inspect',label:'Details',cell:r=><Button variant="secondary" className="compact" aria-label={'Inspect '+r.name} aria-pressed={selected===r.id} onClick={()=>setSelected(r.id)}>Inspect</Button>}];
 return <>
  <section className="admin-panel admin-registry"><div className="admin-panel-title"><h2>{config.caption}</h2><Button variant="secondary" onClick={reset}>Reset view</Button></div>
   <div className="admin-filters"><label>Search sample records<Input type="search" value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}} placeholder="Name or reference"/></label><label>Filter status<Select value={status} onChange={e=>{setStatus(e.target.value);setSelected(null)}}>{['All statuses',...new Set(config.records.map(r=>r.status))].map(s=><option key={s}>{s}</option>)}</Select></label><label>Preview state<Select value={scenario} onChange={e=>{setScenario(e.target.value);setSelected(null)}}>{['ready','loading','empty','error','permission','offline'].map(s=><option value={s} key={s}>{s}</option>)}</Select></label></div>
   {scenario==='loading'?<Skeleton label="Loading sample records"/>:scenario!=='ready'?<StatePanel kind={scenario==='permission'?'permission':scenario==='offline'?'offline':scenario==='error'?'error':'empty'} title={scenario==='permission'?'Sample access denied':scenario==='offline'?'Sample offline state':scenario==='error'?'Sample service error':'No sample records'} description="Simulated state only. No request was made." action={<Button variant="secondary" onClick={reset}>Restore sample records</Button>}/>:<>
    <p role="status" className="admin-result-count">{rows.length} of {config.records.length} sample records</p>
    {rows.length?<DataTable caption={config.caption} rows={rows} rowKey={r=>r.id} columns={columns}/>:<StatePanel kind="empty" title="No matching sample records" description="Try a different search or clear the filters." action={<Button variant="secondary" onClick={reset}>Clear filters</Button>}/>}
    {detail&&<section className="admin-detail" aria-label="Selected sample record"><div className="admin-panel-title"><h3>{detail.name}</h3><Button variant="secondary" onClick={()=>setSelected(null)}>Close details</Button></div><dl><div><dt>Reference</dt><dd>{detail.id}</dd></div><div><dt>{config.labels[1]}</dt><dd>{detail.context}</dd></div><div><dt>Status</dt><dd><AdminStatus value={detail.status}/></dd></div><div><dt>{config.labels[2]}</dt><dd>{detail.detail}</dd></div>{config.quantityLabel&&<div><dt>{config.quantityLabel}</dt><dd>{detail.quantity}</dd></div>}</dl></section>}
   </>}
  </section>
  <section className="admin-panel admin-boundary"><h2>Production requirements</h2><p>{config.boundary}</p></section>
 </>;
}
export function AdminPage({path}:{path:AdminPath}){
 const item=adminDestinations.find(d=>d.path===path)!;
 return <div className="admin-page"><div className="admin-heading"><p className="admin-context">{item.group} / Development preview</p><h1>{path==='/admin'?'Platform overview':item.label}</h1><p>{path==='/admin'?'Inspect platform-wide sample activity, processing health and governance without touching customer data.':adminFixtures[path].description}</p></div>{path==='/admin'?<Overview/>:<Registry key={path} path={path}/>}</div>
}
