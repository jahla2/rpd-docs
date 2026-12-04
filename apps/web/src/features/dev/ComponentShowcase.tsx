'use client';
import {useState} from 'react';
import {Brand,Card,PreviewNotice} from '@/components/ui/primitives';
import {Icon} from '@/components/ui/Icon';
import {FormField} from '@/components/ui/FormField';
import {Button,IconButton,Input,Select,Textarea} from '@/components/ui/controls';
import {StatusBadge,Skeleton,StatePanel,Toast,type Status} from '@/components/ui/states';
import {Dialog} from '@/components/ui/Dialog';
import {Tabs} from '@/components/ui/Tabs';
import {DataTable,Pagination,type Column} from '@/components/ui/DataTable';
const rows=[{id:'DEMO-01',name:'Invoice sample',status:'completed'},{id:'DEMO-02',name:'Statement sample',status:'review'},{id:'DEMO-03',name:'Receipt sample',status:'queued'}] as const;
type Row=(typeof rows)[number];
const columns:Column<Row>[]=[{id:'id',label:'Reference',cell:r=>r.id},{id:'name',label:'Document',cell:r=>r.name},{id:'status',label:'Status',cell:r=><StatusBadge status={r.status}/>}];
export function ComponentShowcase(){
 const [invalid,setInvalid]=useState(true);
 const [notice,setNotice]=useState('');
 const [failed,setFailed]=useState(true);
 const [page,setPage]=useState(1);
 const [busy,setBusy]=useState(false);
 return <><PreviewNotice/><main id="main" tabIndex={-1} className="container component-showcase"><Brand/><h1>React component showcase</h1><p>Development-only local examples. No real records, uploads, authentication or API requests.</p>
 <div className="component-showcase-grid"><Card title="Buttons"><div className="component-showcase-actions"><Button onClick={()=>setNotice('Sample action completed.')}>Primary action</Button><Button variant="secondary" onClick={()=>setNotice('Secondary action completed.')}>Secondary action</Button><Button disabled>Disabled action</Button><Button busy={busy} busyLabel="Working…" onClick={()=>setBusy(true)}>Start sample operation</Button><Button variant="secondary" onClick={()=>setBusy(false)}>Reset operation</Button><IconButton label="Show sample notification" variant="secondary" onClick={()=>setNotice('Sample notification.')}><Icon name="plus"/></IconButton></div><Toast message={notice} onDismiss={()=>setNotice('')}/></Card>
 <Card title="Design primitives"><div className="component-showcase-actions"><span className="ui-icon-example"><Icon name="document" size="feature"/> Document</span><span className="ui-icon-example"><Icon name="review" size="feature"/> Review</span><span className="ui-icon-example"><Icon name="workflow" size="feature"/> Workflow</span></div><p className="ui-accent-example">Evidence and source links</p><p>Sample reference: <code>INV-001</code></p><div className="ui-radius-example"><div>Nested surface</div></div></Card>
 <Card title="Form controls"><FormField id="showcase-name" label="Sample document name" hint="Fixed fictional sample." error={invalid?'Choose a valid sample.':undefined}><Input readOnly value={invalid?'':'Invoice sample'}/></FormField><Button variant="secondary" onClick={()=>setInvalid(value=>!value)}>Toggle validation</Button><FormField id="showcase-type" label="Sample type"><Select defaultValue="invoice"><option value="invoice">Invoice</option><option value="statement">Statement</option></Select></FormField><FormField id="showcase-notes" label="Sample notes"><Textarea readOnly value="Fictional note only."/></FormField></Card>
 <Card title="Dialog and tabs"><Dialog triggerLabel="Open sample dialog" title="Sample dialog"><p>This is a local confirmation example.</p></Dialog><Tabs label="Sample views" items={[{id:'fields',label:'Fields',content:<p>Sample fields panel.</p>},{id:'json',label:'JSON',content:<p>Sample JSON panel.</p>},{id:'evidence',label:'Evidence',content:<p>Sample evidence panel.</p>}]}/></Card>
 <Card title="Processing status"><div className="component-showcase-actions">{(['queued','processing','completed','review','failed'] as Status[]).map(status=><StatusBadge key={status} status={status}/>)}</div><Skeleton label="Loading sample documents"/></Card>
 <Card title="Empty and permission states"><StatePanel kind="empty" title="No documents yet" description="Sample records will appear here."/><StatePanel kind="permission" title="Access required" description="Illustrative permission state. No real authorization is performed."/><StatePanel kind="offline" title="Sample connection unavailable" description="Simulated offline state. No live connection is attempted."/></Card>
 <Card title="Recoverable error">{failed?<StatePanel kind="error" title="Sample unavailable" description="A fictional processing failure." action={<Button onClick={()=>setFailed(false)}>Retry sample</Button>}/>:<p role="status">Sample recovered locally.</p>}<Button variant="secondary" onClick={()=>setFailed(true)}>Reset error</Button></Card></div>
 <Card title="Document table"><DataTable caption="Fictional documents" columns={columns} rows={rows.slice((page-1)*2,page*2)} rowKey={row=>row.id}/><Pagination page={page} pageCount={2} onChange={setPage}/></Card><Card title="Empty table"><DataTable<Row> caption="Empty sample dataset" columns={columns} rows={[]} rowKey={row=>row.id}/></Card>
 </main></>
}
