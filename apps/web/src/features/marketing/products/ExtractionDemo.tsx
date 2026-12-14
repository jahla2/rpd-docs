'use client';
import {useState} from 'react';
import {Tag} from '@/components/ui/primitives';
import {invoiceFields,invoiceItems,invoiceTotalCents,decimal,lineTotalCents,invoiceJson,invoiceSchema,evidenceLabel,type EvidenceId} from '@/demo/extraction';
type View='fields'|'tables'|'json'|'schema';
const views=[['fields','Fields'],['tables','Tables'],['json','JSON'],['schema','Schema']] as const;
export function ExtractionDemo(){
 const [view,setView]=useState<View>('fields');
 const [selected,setSelected]=useState<EvidenceId>('invoice_number');
 const [message,setMessage]=useState('');
 function select(id:EvidenceId){setSelected(id)}
 async function copy(){try{await navigator.clipboard.writeText(invoiceJson);setMessage('Sample JSON copied.')}catch{setView('json');setMessage('Copy unavailable. Select the JSON text to copy manually.')}}
 const selectedLabel=evidenceLabel(selected);
 return <div className="playground extraction-demo">
 <div className="play-toolbar"><div><strong>Extraction studio preview</strong><Tag>Demo data</Tag></div><span className="muted">sample-invoice.pdf · Page 1 of 1 (illustration)</span></div>
 <div className="play-grid">
 <div className="document-area"><p className="panel-label">SOURCE DOCUMENT · SYNTHETIC</p>
 <div className="extraction-paper" aria-label="Synthetic invoice source">
 <div className="paper-title"><div><strong>INVOICE</strong><small>Fictional business record</small></div><Tag>Sample</Tag></div>
 <div className="paper-fields">{invoiceFields.map(field=><div key={field.key} data-evidence={field.key} data-highlighted={selected===field.key} className="paper-field"><small>{field.label}</small><strong>{field.value}</strong></div>)}</div>
 <div className="paper-items"><table><caption>Line items (USD)</caption><thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Rate</th><th scope="col">Amount</th></tr></thead><tbody>{invoiceItems.map(item=><tr key={item.id} data-evidence={item.id} data-highlighted={selected===item.id}><th scope="row">{item.description}</th><td>{item.quantity}</td><td>{decimal(item.unitPriceCents)}</td><td>{decimal(lineTotalCents(item))}</td></tr>)}</tbody></table></div>
 <div className="paper-total" data-evidence="grand_total" data-highlighted={selected==='grand_total'}><span>Grand total</span><strong>USD {decimal(invoiceTotalCents)}</strong></div>
 <small className="paper-note">Illustration generated from a fixed fixture. No actual document upload.</small>
 </div>
 <p className="source-selection" aria-live="polite">Highlighted source: {selectedLabel} · Page 1</p>
 </div>
 <div className="result-area"><div className="result-toolbar"><div role="group" aria-label="Extraction result view" className="switcher extraction-switcher">{views.map(([id,label])=><button type="button" key={id} aria-pressed={view===id} onClick={()=>{setView(id);setMessage('')}}>{label}</button>)}</div><button type="button" className="button button-secondary compact" onClick={copy}>Copy JSON</button></div>
 <p className="panel-label">STRUCTURED SAMPLE OUTPUT</p>
 {view==='fields'&&<div className="field-list">{invoiceFields.map(field=><button type="button" key={field.key} className="field-button" aria-pressed={selected===field.key} onClick={()=>select(field.key)}><span><small>{field.label}</small><strong>{field.value}</strong></span><span className="field-evidence">Page 1</span></button>)}<button type="button" className="field-button" aria-pressed={selected==='grand_total'} onClick={()=>select('grand_total')}><span><small>Grand total</small><strong>{decimal(invoiceTotalCents)}</strong></span><span className="field-evidence">Page 1</span></button></div>}
 {view==='tables'&&<div className="table-scroll extraction-table" role="region" tabIndex={0} aria-label="Extracted line items"><table><caption>Select a line item to inspect its source row.</caption><thead><tr><th scope="col">Description</th><th scope="col">Quantity</th><th scope="col">Unit price</th><th scope="col">Amount</th></tr></thead><tbody>{invoiceItems.map(item=><tr key={item.id}><th scope="row"><button type="button" className="row-select" aria-pressed={selected===item.id} onClick={()=>select(item.id)}>{item.description}</button></th><td>{item.quantity}</td><td>{decimal(item.unitPriceCents)}</td><td>{decimal(lineTotalCents(item))}</td></tr>)}</tbody><tfoot><tr><th scope="row" colSpan={3}>Grand total (USD)</th><td>{decimal(invoiceTotalCents)}</td></tr></tfoot></table></div>}
 {view==='json'&&<pre className="code-block" tabIndex={0} aria-label="Sample extraction JSON">{invoiceJson}</pre>}
 {view==='schema'&&<pre className="code-block" tabIndex={0} aria-label="Illustrative invoice JSON schema">{JSON.stringify(invoiceSchema,null,2)}</pre>}
 <p className="copy-feedback" role="status">{message}</p><div className="evidence-note"><strong>Evidence-first design</strong><p>Select a field or line item to highlight its source. The JSON and schema are illustrative, not the live API contract. No OCR, LLM or network extraction is performed.</p></div>
 </div></div></div>
}
