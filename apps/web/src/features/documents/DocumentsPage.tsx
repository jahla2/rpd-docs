'use client';
import {useState} from 'react';
import Link from 'next/link';
import {findStudioDocument} from '@/demo/studio';
import {Card,Tag} from '@/components/ui/primitives';
import {Button,Input,Select} from '@/components/ui/controls';
import {FormField} from '@/components/ui/FormField';
import {DataTable,Pagination,type Column} from '@/components/ui/DataTable';
import {Dialog} from '@/components/ui/Dialog';
import {StatusBadge,StatePanel,Skeleton,Toast} from '@/components/ui/states';
import {initialDocuments,sampleBatch,batchReason,addSampleBatch,changeDocument,filterDocuments,type DocumentRow} from '@/demo/documents';
import type {DemoWorkspace} from '@/demo/dashboard';
import {useDemoWorkspace} from '@/features/workspace/WorkspaceContext';
const pageSize=8;
const statuses=['all','completed','review','processing','queued','failed','cancelled'] as const;
const labels={all:'All statuses',completed:'Completed',review:'Review required',processing:'Processing',queued:'Queued',failed:'Failed',cancelled:'Cancelled'} as const;
export function DocumentsPage(){const workspace=useDemoWorkspace();return <DocumentSession key={workspace} workspace={workspace}/>}
function DocumentSession({workspace}:{workspace:DemoWorkspace}){
 const [rows,setRows]=useState(()=>initialDocuments(workspace));
 const [query,setQuery]=useState('');const [status,setStatus]=useState('all');const [kind,setKind]=useState('all');const [page,setPage]=useState(1);
 const [scenario,setScenario]=useState('ready');const [selected,setSelected]=useState<string[]>(['invoice','receipt']);const [notice,setNotice]=useState('');
 const [active,setActive]=useState<string|null>(null);
 const filtered=filterDocuments(rows,query,status,kind);const totalPages=Math.max(1,Math.ceil(filtered.length/pageSize));const currentPage=Math.min(page,totalPages);
 const items=sampleBatch(workspace);const activeRow=rows.find(row=>row.id===active);
 function resetFilters(){setQuery('');setStatus('all');setKind('all');setPage(1)}
 function reset(){setRows(initialDocuments(workspace));resetFilters();setScenario('ready');setSelected(['invoice','receipt']);setActive(null);setNotice('Sample session reset.')}
 function runBatch(){const result=addSampleBatch(workspace,rows,selected);setRows(result.rows);resetFilters();setNotice(result.added+' sample records queued locally; '+result.blocked+' blocked. No files transferred.');setSelected([])}
 function action(id:string,operation:'advance'|'cancel'|'reprocess'){setRows(old=>changeDocument(old,id,operation));setNotice('Sample '+operation+' applied locally. No server operation.')}
 const columns:Column<DocumentRow>[]=[
 {id:'document',label:'Document',cell:r=><><Button variant="secondary" onClick={()=>setActive(r.id)}>{r.id}</Button><p>{r.name}</p></>},
 {id:'kind',label:'Type / pages',cell:r=><>{r.kind}<p>{r.pages} {r.pages===1?'page':'pages'}</p></>},
 {id:'status',label:'Status',cell:r=><>{r.status==='cancelled'?<Tag>Cancelled</Tag>:<StatusBadge status={r.status}/>}<p>{r.progress}% · Attempt {r.attempt}</p>{r.error&&<p className="document-error">{r.error}</p>}</>},
 {id:'date',label:'Sample date',cell:r=>r.day},
 {id:'actions',label:'Local actions',cell:r=><div className="document-row-actions">{(r.status==='queued'||r.status==='processing')?<><Button variant="secondary" aria-label={'Advance '+r.id} onClick={()=>action(r.id,'advance')}>Advance {r.id}</Button><Button variant="secondary" aria-label={'Cancel '+r.id} onClick={()=>action(r.id,'cancel')}>Cancel {r.id}</Button></>:<Button variant="secondary" aria-label={'Reprocess '+r.id} onClick={()=>action(r.id,'reprocess')}>Reprocess {r.id}</Button>}</div>}
 ];
 return <div className="documents-preview">
 <div className="documents-toolbar"><div><Tag>Fictional document records</Tag><p>Local changes affect this session only. Overview remains a fixed sample snapshot.</p></div><div className="actions">
 <Dialog triggerLabel="Preview batch upload" title="Synthetic batch upload"><div className="document-batch"><p>Select built-in metadata examples only. No file input, drag-and-drop or transfer. The format and size rules are illustrative, not approved production limits.</p>
 {items.map(item=>{const reason=batchReason(item,rows);return <label key={item.key} className="document-batch-item"><input type="checkbox" checked={selected.includes(item.key)} onChange={e=>setSelected(old=>e.target.checked?[...old,item.key]:old.filter(k=>k!==item.key))}/><span><strong>{item.name}</strong><span>{item.mime} · {Math.ceil(item.bytes/1000)} KB</span><Tag tone={reason==='Ready'?'success':'planned'}>{reason}</Tag></span></label>})}
 <Button disabled={!selected.length} onClick={runBatch}>Queue selected samples</Button><p role="status">{notice}</p></div></Dialog>
 <Button variant="secondary" onClick={reset}>Reset documents</Button></div></div>
 <Card title="Document library"><div className="documents-filters"><FormField id="document-query" label="Search documents"><Input value={query} placeholder="Sample name or ID" onChange={e=>{setQuery(e.target.value);setPage(1)}}/></FormField><FormField id="document-status" label="Document status"><Select value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}>{statuses.map(s=><option key={s} value={s}>{labels[s]}</option>)}</Select></FormField><FormField id="document-kind" label="Document type"><Select value={kind} onChange={e=>{setKind(e.target.value);setPage(1)}}>{['all','Invoice','Statement','Receipt','Packing list'].map(s=><option key={s} value={s}>{s==='all'?'All types':s}</option>)}</Select></FormField><FormField id="document-state" label="Library state"><Select value={scenario} onChange={e=>setScenario(e.target.value)}>{['ready','loading','empty','error','permission','offline'].map(s=><option key={s} value={s}>{s==='ready'?'Sample library':s}</option>)}</Select></FormField></div>
 {scenario==='loading'?<><Skeleton label="Loading sample documents"/><Button onClick={()=>setScenario('ready')}>Restore sample library</Button></>:scenario!=='ready'?<StatePanel kind={scenario==='permission'?'permission':scenario==='empty'?'empty':'error'} title={'Sample library: '+scenario} description="This is an illustrative local state, not a real service response." action={<Button onClick={()=>setScenario('ready')}>Restore sample library</Button>}/>:<>
 <p role="status">{filtered.length} matching sample documents · {rows.length} total</p>
 {filtered.length?<><DataTable caption="Synthetic document library" columns={columns} rows={filtered.slice((currentPage-1)*pageSize,currentPage*pageSize)} rowKey={r=>r.id}/><Pagination page={currentPage} pageCount={totalPages} onChange={setPage}/></>:<StatePanel kind="empty" title="No matching documents" description="Change the filters to find fictional records." action={<Button variant="secondary" onClick={resetFilters}>Clear filters</Button>}/>}</>}
 </Card>
 {activeRow&&<Card title="Selected document preview"><p>{activeRow.id} · {activeRow.name}</p><p>Original sample source: {activeRow.source} · {activeRow.pages} pages · Attempt {activeRow.attempt}</p>{findStudioDocument(activeRow.id,workspace)?<Link className="button button-primary" href={'/app/documents/'+activeRow.id}>Open Document Studio</Link>:<p>New batch records are session-only; source preview is unavailable for them.</p>}<p>Studio opens the original fixed synthetic snapshot, not unsaved metadata changes in this session.</p><Button variant="secondary" onClick={()=>setActive(null)}>Clear selected document</Button></Card>}
 <Toast message={notice} onDismiss={()=>setNotice('')}/>
 </div>
}
