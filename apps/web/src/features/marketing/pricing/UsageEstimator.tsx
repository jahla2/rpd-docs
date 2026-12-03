'use client';
import { useState } from 'react';
import { FormField } from '@/components/ui/FormField';
import { Tag } from '@/components/ui/primitives';
import { estimateUsage,operations,MAX_PAGES,type OperationId } from './usage';
const format=new Intl.NumberFormat('en-US');
export function UsageEstimator(){
 const [pages,setPages]=useState('1000');
 const [operation,setOperation]=useState<OperationId>('standard');
 const estimate=estimateUsage(pages,operation);
 const error=estimate?undefined:'Enter a whole number from 1 to '+format.format(MAX_PAGES)+'.';
 return <div className="estimator">
 <div className="estimator-inputs">
 <Tag tone="planned">Illustrative units · not a quote</Tag>
 <h3>Estimate monthly usage</h3>
 <p>Choose a sample operation and page count. Nothing is submitted or stored.</p>
 <FormField id="usage-pages" label="Pages per month" hint="Whole pages, up to 1,000,000." error={error}>
 <input id="usage-pages" type="text" inputMode="numeric" value={pages} onChange={e=>setPages(e.target.value)} aria-invalid={Boolean(error)} aria-describedby={'usage-pages-hint'+(error?' usage-pages-error':'')}/>
 </FormField>
 <FormField id="usage-operation" label="Illustrative operation" hint="Units are examples, not approved rates.">
 <select id="usage-operation" value={operation} onChange={e=>setOperation(e.target.value as OperationId)} aria-describedby="usage-operation-hint">{operations.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select>
 </FormField>
 <button type="button" className="button button-secondary" onClick={()=>{setPages('1000');setOperation('standard')}}>Reset estimate</button>
 </div>
 <div className="estimate-result" aria-live="polite" aria-atomic="true"><span className="eyebrow">Estimated example usage</span><strong className="estimate-number" data-testid="estimate-units">{estimate?format.format(estimate.units):'—'}</strong><span>illustrative units / month</span><div className="estimate-equation">{estimate?format.format(estimate.pages)+' pages × '+estimate.unitsPerPage+' units per page':'Enter a valid page count to estimate.'}</div><p>{operations.find(item=>item.id===operation)?.description}</p><div className="estimate-note">No dollar estimate, payment or actual credit deduction. Commercial rates, quotas and overage rules are pending.</div></div>
 </div>
}
