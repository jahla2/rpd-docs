'use client';
import {useState} from 'react';
import {Tag} from '@/components/ui/primitives';
import {contractFields,initialContract,fieldStatus,contractIssues,correctContract} from '@/demo/contracts';
const labels={aligned:'Evidence aligned',mismatch:'Value discrepancy',missing:'Missing evidence'} as const;
export function ContractsDemo(){
 const [values,setValues]=useState(initialContract);
 const [selected,setSelected]=useState('payment');
 const field=contractFields.find(f=>f.id===selected)??contractFields[0];
 const status=fieldStatus(field,values[field.id]);
 const issues=contractIssues(values);
 return <div className="playground recon-demo contracts-demo">
 <div className="play-toolbar"><div><strong>Contract evidence review</strong><Tag>Demo data</Tag></div><button type="button" className="button button-secondary compact" onClick={()=>{setValues(initialContract());setSelected('payment')}}>Reset preview</button></div>
 <div className="recon-summary" role="status"><div><small>Fields</small><strong>{contractFields.length}</strong></div><div><small>Evidence aligned</small><strong>{contractFields.length-issues.length}</strong></div><div><small>Review required</small><strong data-testid="contract-issues">{issues.length}</strong></div><div><small>Decision</small><span>{issues.length?'Pending review':'Fields aligned'}</span></div></div>
 <div className="recon-layout">
 <div className="recon-results"><h3>Agreement fields</h3><p className="muted">Select a field to inspect its fictional clause evidence.</p><div className="field-list">{contractFields.map(f=>{const state=fieldStatus(f,values[f.id]);return <button key={f.id} type="button" className="field-button recon-row" aria-pressed={f.id===selected} onClick={()=>setSelected(f.id)}><span><strong>{f.label}</strong><small>{values[f.id]??'Not extracted'}</small></span><Tag tone={state==='aligned'?'success':'planned'}>{labels[state]}</Tag></button>})}</div></div>
 <div className="recon-inspector"><h3>{field.label}</h3><div className="recon-compare"><div className="recon-value"><h4>Source clause</h4>{field.clause!==null?<><p>sample-agreement-301.pdf · Page {field.page}</p><p>{field.clause}</p><dl><dt>Normalized evidence</dt><dd>{field.source}</dd></dl></>:<><Tag tone="planned">Missing evidence</Tag><p>No renewal notice clause is supplied in this fictional sample. Do not infer a term from its absence.</p></>}</div><div className="recon-value"><h4>Extracted field</h4><dl><dt>Original extraction</dt><dd data-testid="contract-original">{field.extracted??'Not extracted'}</dd><dt>Current value</dt><dd data-testid="contract-current">{values[field.id]??'Not extracted'}</dd></dl><Tag tone={status==='aligned'?'success':'planned'}>{labels[status]}</Tag></div></div>
 {status==='mismatch'&&<button type="button" className="button button-secondary" onClick={()=>setValues(old=>correctContract(old,field.id))}>Apply source evidence correction</button>}
 {status==='missing'&&<p className="evidence-note">Manual review required. A missing clause cannot be corrected without additional source evidence.</p>}
 <p className="muted">Local field review only. No contract approval, signature, renewal scheduling or legal interpretation.</p></div></div></div>
}
