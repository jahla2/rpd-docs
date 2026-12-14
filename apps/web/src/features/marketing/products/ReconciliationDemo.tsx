'use client';
import {useState} from 'react';
import {Tag} from '@/components/ui/primitives';
import {decimal} from '@/demo/extraction';
import {initialRecon,loadErp,addMissingErp,addMissingSource,correctSource,matchRecords,canApprove,approveRecon,exportPreview,statusLabels,sampleErp,supplementalSource,supplementalErp,type MatchStatus} from '@/demo/reconciliation';
type Filter='all'|'matched'|'exceptions';
export function ReconciliationDemo(){
 const [state,setState]=useState(initialRecon);
 const [filter,setFilter]=useState<Filter>('all');
 const [selected,setSelected]=useState<string|null>(null);
 const [showExport,setShowExport]=useState(false);
 const rows=state.imported?matchRecords(state.sources,state.erp):[];
 const matched=rows.filter(r=>r.status==='matched').length;
 const exceptions=rows.length-matched;
 const visible=rows.filter(r=>filter==='all'||(filter==='matched'?r.status==='matched':r.status!=='matched'));
 const detail=visible.find(r=>r.key===selected)??visible[0];
 const source=detail?.sources.length===1?detail.sources[0]:null;
 const erp=detail?.erp.length===1?detail.erp[0]:null;
 const ready=canApprove(state);
 const exported=showExport?exportPreview(state):null;
 function reset(){setState(initialRecon());setFilter('all');setSelected(null);setShowExport(false)}
 function tone(status:MatchStatus){return status==='matched'?'success':'planned'}
 return <div className="playground recon-demo"><div className="play-toolbar"><div><strong>ERP reconciliation preview</strong><Tag>Demo data</Tag></div><button type="button" className="button button-secondary compact" onClick={reset}>Reset preview</button></div>
 <div className="recon-import"><div><h3>Sample ERP dataset</h3><p className="muted">Fictional CSV-style records · supplier, reference, currency, amount · {sampleErp.length} initial rows.</p></div><button type="button" className="button button-primary" disabled={state.imported} onClick={()=>setState(loadErp)}>{state.imported?'Sample ERP loaded':'Load sample ERP dataset'}</button></div>
 <div className="recon-import-sample table-scroll" role="region" aria-label="Sample ERP import columns" tabIndex={0}><table><caption>Example import mapping (fictional)</caption><thead><tr><th scope="col">Supplier</th><th scope="col">Reference</th><th scope="col">Currency</th><th scope="col">Amount</th></tr></thead><tbody>{sampleErp.map(e=><tr key={e.id}><td>{e.supplier}</td><td>{e.reference}</td><td>{e.currency}</td><td>{decimal(e.amountCents)}</td></tr>)}</tbody></table></div>
 {state.imported?<><div className="recon-summary" role="status"><div><small>Source records</small><strong>{state.sources.length}</strong></div><div><small>ERP records</small><strong>{state.erp.length}</strong></div><div><small>Matched</small><strong>{matched}</strong></div><div><small>Exceptions</small><strong>{exceptions}</strong></div></div>
 <div className="recon-layout"><div className="recon-results"><h3>Match results</h3><p className="muted">Exact supplier + reference + currency. Amount and source evidence must both agree.</p><div className="switcher recon-filter" role="group" aria-label="Filter match results">{([['all','All'],['matched','Matched'],['exceptions','Exceptions']] as const).map(([id,label])=><button key={id} type="button" aria-pressed={filter===id} onClick={()=>{setFilter(id);setSelected(null)}}>{label}</button>)}</div>
 <div className="field-list">{visible.length?visible.map(row=><button type="button" key={row.key} className="field-button recon-row" aria-pressed={detail?.key===row.key} onClick={()=>setSelected(row.key)}><span><small>{row.identity.supplier} · {row.identity.currency}</small><strong>{row.identity.reference}</strong></span><Tag tone={tone(row.status)}>{statusLabels[row.status]}</Tag></button>):<p className="evidence-note">No records in this filter.</p>}</div></div>
 <div className="recon-inspector"><h3>Source and ERP comparison</h3>{detail?<><div className="feature-top"><strong>{detail.identity.reference}</strong><Tag tone={tone(detail.status)}>{statusLabels[detail.status]}</Tag></div><div className="recon-compare"><div className="recon-value"><h4>Document evidence</h4>{source?<><p>{source.kind}</p><p>{source.file} · Page {source.page}</p><dl><dt>Source amount</dt><dd>{source.currency} {decimal(source.sourceCents)}</dd><dt>Extracted amount</dt><dd>{source.currency} {decimal(source.extractedCents)}</dd></dl></>:<p>{detail.sources.length?'Multiple source records share the key.':'No source record available.'}</p>}</div><div className="recon-value"><h4>ERP record</h4>{erp?<><p>{erp.id}</p><dl><dt>ERP amount</dt><dd>{erp.currency} {decimal(erp.amountCents)}</dd></dl></>:<p>{detail.erp.length?'Multiple ERP records share the key.':'No ERP record available.'}</p>}</div></div><p className="recon-difference">Extracted − ERP: {detail.differenceCents===null?'Not comparable':detail.identity.currency+' '+decimal(detail.differenceCents)}</p>
 {source&&source.extractedCents!==source.sourceCents&&<button type="button" className="button button-secondary" disabled={state.approved} onClick={()=>setState(old=>correctSource(old,source.id))}>Apply source evidence correction</button>}
 {detail.status==='missing_erp'&&detail.identity.reference===supplementalErp.reference&&<button type="button" className="button button-secondary" disabled={state.approved} onClick={()=>setState(addMissingErp)}>Load supplemental ERP record</button>}
 {detail.status==='missing_source'&&detail.identity.reference===supplementalSource.reference&&<button type="button" className="button button-secondary" disabled={state.approved} onClick={()=>setState(addMissingSource)}>Load supplemental source document</button>}
 <p className="muted">Resolution uses fixed evidence or supplemental sample records only. No arbitrary matching or financial write-off.</p></>:<p>Select a match result to inspect its evidence.</p>}</div></div>
 <div className="recon-footer"><div className="recon-approval"><h3>Approval and export</h3><p role="status">{state.approved?'Local reconciliation approved.':ready?'All source and ERP records match. Ready for local approval.':'Resolve all exceptions before approval.'}</p><button type="button" className="button button-primary" disabled={!ready||state.approved} onClick={()=>setState(approveRecon)}>{state.approved?'Reconciliation approved':'Approve reconciliation'}</button><button type="button" className="button button-secondary" disabled={!state.approved} onClick={()=>setShowExport(old=>!old)}>{showExport?'Hide CSV preview':'Show CSV preview'}</button><p className="muted">CSV text preview only. No ERP writes or actual file export.</p></div><div className="recon-history"><h3>Local activity history</h3><ol>{state.history.map((item,index)=><li key={index}>{item}</li>)}</ol></div></div>
 {exported!==null&&<div className="recon-export"><h3>Approved CSV preview</h3><pre className="code-block" tabIndex={0} aria-label="Approved CSV preview">{exported}</pre></div>}</>:<div className="recon-empty"><strong>Awaiting sample import</strong><p>Load the fictional ERP dataset to compare invoices and statement transactions. No actual file upload is supported.</p></div>}</div>
}
