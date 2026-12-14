'use client';
import {useState} from 'react';
import {Tag} from '@/components/ui/primitives';
import {decimal} from '@/demo/extraction';
import {compareOrder,procurementCases,type OrderLine} from '@/demo/procurement';

function DocumentEvidence({title,file,line}:{title:string;file:string;line:OrderLine}){
 return <div className="recon-value"><h4>{title}</h4><p>{file} · Page 1 · Line 1</p><dl>
  <dt>Supplier</dt><dd>{line.supplier}</dd><dt>PO reference</dt><dd>{line.order}</dd><dt>Item</dt><dd>{line.sku}</dd>
  <dt>Quantity</dt><dd>{line.quantity}</dd><dt>Unit price</dt><dd>{line.currency} {decimal(line.unitCents)}</dd>
  <dt>Line amount</dt><dd>{line.currency} {decimal(line.quantity*line.unitCents)}</dd>
 </dl></div>
}
export function ProcurementDemo(){
 const [selected,setSelected]=useState('quantity');
 const sample=procurementCases.find(c=>c.id===selected)??procurementCases[1];
 const result=compareOrder(sample.po,sample.invoice);
 return <div className="playground recon-demo procurement-demo">
  <div className="play-toolbar"><div><strong>Purchase order comparison</strong><Tag>Demo data</Tag></div><button type="button" className="button button-secondary compact" onClick={()=>setSelected('quantity')}>Reset preview</button></div>
  <div className="recon-layout">
   <div className="recon-results"><h3>Choose a sample invoice</h3><p className="muted">Compare the same fictional order against four different invoices.</p><div className="field-list">{procurementCases.map(c=><button type="button" key={c.id} className="field-button recon-row" aria-pressed={selected===c.id} onClick={()=>setSelected(c.id)}><span><strong>{c.label}</strong><small>{c.invoiceFile}</small></span></button>)}</div></div>
   <div className="recon-inspector"><h3>Source evidence comparison</h3><div className="recon-compare"><DocumentEvidence title="Purchase order" file="sample-po-101.pdf" line={sample.po}/><DocumentEvidence title="Invoice" file={sample.invoiceFile} line={sample.invoice}/></div>
    <div role="status"><Tag tone={result.aligned?'success':'planned'}>{result.aligned?'Fields aligned':'Review required'}</Tag><p className="recon-difference">Invoice − PO: {result.difference===null?'Not comparable':sample.po.currency+' '+decimal(result.difference)}</p>{result.issues.length>0?<ul>{result.issues.map(issue=><li key={issue}>{issue}</li>)}</ul>:<p>All compared fields agree in this sample. Receipt and approval checks are still required.</p>}</div>
    <p className="muted">This two-document comparison is illustrative only. No approval, payment, receipt verification or ERP write is available.</p>
   </div>
  </div>
 </div>
}
