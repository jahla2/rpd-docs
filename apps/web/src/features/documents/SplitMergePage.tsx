'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Card,Tag} from '@/components/ui/primitives';
import {Button,Input,Select} from '@/components/ui/controls';
import {FormField} from '@/components/ui/FormField';
import {Dialog} from '@/components/ui/Dialog';
import {DataTable} from '@/components/ui/DataTable';
import {StatePanel,Skeleton} from '@/components/ui/states';
import {packetDocuments,makePacket,suggestedRanges,organize,movePage,lineageValid,type PageGroup} from '@/demo/page-organization';
import type {DemoWorkspace} from '@/demo/dashboard';
import {useDemoWorkspace} from '@/features/workspace/WorkspaceContext';
export function SplitMergePage(){const workspace=useDemoWorkspace();return <PageSession key={workspace} workspace={workspace}/>}
function PageSession({workspace}:{workspace:DemoWorkspace}){
 const docs=packetDocuments(workspace);
 const defaults=docs.slice(0,2).map(d=>d.id);
 const [ids,setIds]=useState(defaults),[mode,setMode]=useState<'split'|'merge'>('split');
 const [ranges,setRanges]=useState(()=>suggestedRanges(makePacket(workspace,defaults)));
 const [order,setOrder]=useState(()=>makePacket(workspace,defaults).map(p=>p.id));
 const [scenario,setScenario]=useState('ready'),[selected,setSelected]=useState<string|null>(null),[saved,setSaved]=useState<PageGroup[][]>([]),[confirmed,setConfirmed]=useState(false),[notice,setNotice]=useState('');
 const pages=makePacket(workspace,ids),preview=organize(pages,mode,ranges,order),valid=!preview.error&&lineageValid(pages,preview.groups);
 const active=pages.find(p=>p.id===selected);
 function selectSources(next:string[]){const packet=makePacket(workspace,next);setIds(next);setRanges(suggestedRanges(packet));setOrder(packet.map(p=>p.id));setSelected(null);setConfirmed(false)}
 function reset(){selectSources(defaults);setMode('split');setSaved([]);setScenario('ready');setNotice('Sample packet reset.')}
 function save(){if(!valid||!confirmed)return;setSaved(old=>[...old,structuredClone(preview.groups)]);setConfirmed(false);setNotice('Local lineage plan recorded. No PDF or document record created.')}
 return <div className="organize-module"><div className="documents-toolbar"><div><Tag>Page organization preview</Tag><p>Original sample references only. No PDF bytes, actual split, merge, deletion or download.</p></div><Button variant="secondary" onClick={reset}>Reset packet</Button></div>
 <FormField id="split-state" label="Page organization state"><Select value={scenario} onChange={e=>setScenario(e.target.value)}>{['ready','loading','empty','error','permission','offline'].map(s=><option key={s} value={s}>{s==='ready'?'Sample packet':s}</option>)}</Select></FormField>
 {scenario==='loading'?<><Skeleton label="Loading sample pages"/><Button onClick={()=>setScenario('ready')}>Restore packet</Button></>:scenario!=='ready'?<StatePanel kind={scenario==='permission'?'permission':scenario==='empty'?'empty':'error'} title={'Sample packet: '+scenario} description="Local illustrative state." action={<Button onClick={()=>setScenario('ready')}>Restore packet</Button>}/>:<>
 <div className="organize-grid"><Card title="Source documents"><div className="organize-stack">{docs.map(d=><label className="schema-checkbox" key={d.id}><input type="checkbox" checked={ids.includes(d.id)} onChange={e=>selectSources(e.target.checked?[...ids,d.id]:ids.filter(id=>id!==d.id))}/><span>{d.id} · {d.name} · {d.pages} pages</span></label>)}<p>{pages.length} original pages in the selected packet.</p><Link href="/app/documents">Document library</Link></div></Card>
 <Card title="Operation settings"><div className="organize-stack"><FormField id="split-mode" label="Operation"><Select value={mode} onChange={e=>{setMode(e.target.value==='merge'?'merge':'split');setConfirmed(false)}}><option value="split">Split into parts</option><option value="merge">Merge and reorder</option></Select></FormField>{mode==='split'?<><FormField id="split-ranges" label="Packet page ranges" hint="Cover every page in order, exactly once." error={preview.error??undefined}><Input value={ranges} onChange={e=>{setRanges(e.target.value);setConfirmed(false)}}/></FormField><Button variant="secondary" onClick={()=>{setRanges(suggestedRanges(pages));setConfirmed(false)}}>Use source boundaries</Button></>:<p>Use the move controls on each page. Every original page must be retained exactly once.</p>}</div></Card></div>
 <Card title="Page thumbnails"><div className="page-grid">{(mode==='merge'?order.map(id=>pages.find(p=>p.id===id)!).filter(Boolean):pages).map((p,i)=><div className="page-tile" key={p.id}><Button variant="secondary" aria-pressed={selected===p.id} onClick={()=>setSelected(p.id)}><svg aria-hidden="true" width="40" height="48" viewBox="0 0 40 48"><rect x="2" y="2" width="36" height="44" rx="3" fill="none" stroke="currentColor"/><path d="M7 12h26M7 19h26M7 26h20M7 33h24" stroke="currentColor"/></svg><span>Packet {i+1} · {p.documentId} page {p.page}</span></Button><p>{p.kind}</p>{mode==='merge'&&<div className="actions"><Button variant="secondary" disabled={i===0} onClick={()=>{setOrder(old=>movePage(old,i,-1));setConfirmed(false)}}>Move {p.id} up</Button><Button variant="secondary" disabled={i===order.length-1} onClick={()=>{setOrder(old=>movePage(old,i,1));setConfirmed(false)}}>Move {p.id} down</Button></div>}</div>)}</div>{active&&<div className="sample-source"><strong>{active.name} · Original page {active.page}</strong><p>{active.kind} · {active.documentId}</p><Link href={'/app/documents/'+active.documentId}>Open original Studio snapshot</Link></div>}</Card>
 <Card title="Output and lineage preview">{!valid?<StatePanel kind="error" title="Invalid page plan" description={preview.error??'Page lineage is incomplete.'}/>:<div className="organize-stack"><Tag tone="success">All {pages.length} original pages retained once</Tag>{preview.groups.map(g=><div className="studio-field" key={g.name}><strong>{g.name} · {g.pages.length} pages</strong><DataTable caption={g.name+' lineage'} rows={g.pages.map((p,i)=>({...p,position:i+1}))} rowKey={p=>p.id} columns={[{id:'position',label:'Output page',cell:p=>p.position},{id:'document',label:'Original document',cell:p=>p.documentId},{id:'page',label:'Original page',cell:p=>p.page},{id:'kind',label:'Type hint',cell:p=>p.kind}]}/></div>)}</div>}
 <Dialog triggerLabel="Record plan preview" title="Confirm local lineage plan"><div className="organize-stack"><p>Only a local metadata snapshot is saved. Original pages are not changed.</p><label className="schema-checkbox"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>Confirm local plan</label><Button disabled={!valid||!confirmed} onClick={save}>Save local plan</Button><p role="status">{notice}</p></div></Dialog></Card>
 <Card title="Local plan history"><p role="status">{saved.length} saved sample plans.</p>{saved.map((groups,i)=><details key={i}><summary>Plan {i+1} · {groups.length} output groups</summary><pre className="studio-code" tabIndex={0}>{JSON.stringify(groups.map(g=>({name:g.name,pages:g.pages.map(p=>({documentId:p.documentId,page:p.page}))})),null,2)}</pre></details>)}</Card>
 </>}</div>
}
