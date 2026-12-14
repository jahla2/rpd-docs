'use client';
import {useState} from 'react';
import {Tag} from '@/components/ui/primitives';
import {packingLine,logisticsCases,compareDelivery,type ShipmentLine} from '@/demo/logistics';

function Evidence({title,file,line,damaged}:{title:string;file:string;line:ShipmentLine;damaged?:number}){
 return <div className="recon-value"><h4>{title}</h4><p>{file} · Page 1 · Line 1</p><dl>
  <dt>Shipment reference</dt><dd>{line.shipment}</dd><dt>Order reference</dt><dd>{line.order}</dd><dt>Item code</dt><dd>{line.sku}</dd><dt>Quantity</dt><dd>{line.quantity} {line.unit}</dd>
  {damaged!==undefined&&<><dt>Damaged</dt><dd>{damaged} {line.unit}</dd></>}
 </dl></div>
}
export function LogisticsDemo(){
 const [selected,setSelected]=useState('short');
 const sample=logisticsCases.find(c=>c.id===selected)??logisticsCases[1];
 const result=compareDelivery(packingLine,sample.receipt);
 return <div className="playground recon-demo logistics-demo">
  <div className="play-toolbar"><div><strong>Delivery evidence comparison</strong><Tag>Demo data</Tag></div><button type="button" className="button button-secondary compact" onClick={()=>setSelected('short')}>Reset preview</button></div>
  <div className="recon-layout">
   <div className="recon-results"><h3>Choose a sample delivery</h3><p className="muted">Inspect five fictional receipt scenarios against the same packing list.</p><div className="field-list">{logisticsCases.map(c=><button key={c.id} type="button" className="field-button recon-row" aria-pressed={selected===c.id} onClick={()=>setSelected(c.id)}><span><strong>{c.label}</strong><small>{c.file??'No receipt supplied'}</small></span></button>)}</div></div>
   <div className="recon-inspector"><h3>Source evidence comparison</h3><div className="recon-compare"><Evidence title="Packing list" file="sample-packing-201.pdf" line={packingLine}/>{sample.receipt&&sample.file?<Evidence title="Delivery receipt" file={sample.file} line={sample.receipt} damaged={sample.receipt.damaged}/>:<div className="recon-value"><h4>Delivery receipt</h4><Tag tone="planned">Missing evidence</Tag><p>No receipt is supplied for this scenario. Received quantities cannot be verified.</p></div>}</div>
   <div role="status"><Tag tone={result.aligned?'success':'planned'}>{result.aligned?'Fields aligned':'Review required'}</Tag><p className="recon-difference">Received − expected: {result.difference===null?'Not comparable':result.difference+' '+packingLine.unit}</p><p>Reported undamaged quantity: {result.usable===null?'Unknown':result.usable+' '+packingLine.unit}</p>{result.issues.length?<ul>{result.issues.map(issue=><li key={issue}>{issue}</li>)}</ul>:<p>Displayed fields agree. Physical inspection and authorization remain separate checks.</p>}</div>
   <p className="muted">Synthetic document fields only. No real shipment tracking, stock updates, delivery confirmation or approval.</p></div>
  </div>
 </div>
}
