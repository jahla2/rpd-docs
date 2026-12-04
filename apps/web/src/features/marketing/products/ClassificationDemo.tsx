'use client';
import {useState} from 'react';
import {CTA,Tag} from '@/components/ui/primitives';
import {classificationSamples,getClassificationSample,classifyPreview,classLabels,type SampleId} from '@/demo/classification';
export function ClassificationDemo(){
 const [sampleId,setSampleId]=useState<SampleId>('invoice');
 const [customEnabled,setCustomEnabled]=useState(false);
 const [selected,setSelected]=useState<string|null>(null);
 const sample=getClassificationSample(sampleId);
 const result=classifyPreview(sample,customEnabled);
 const selectedEvidence=result.evidence.find(line=>line.id===selected);
 const review=result.route==='manual_review';
 function reset(){setSampleId('invoice');setCustomEnabled(false);setSelected(null)}
 return <div className="playground classification-demo">
 <div className="play-toolbar"><div><strong>Classification playground</strong><Tag>Demo data</Tag></div><button type="button" className="button button-secondary compact" onClick={reset}>Reset preview</button></div>
 <div className="classification-controls"><label className="sample-label">Sample document<select value={sampleId} onChange={e=>{setSampleId(getClassificationSample(e.target.value).id);setSelected(null)}}>{classificationSamples.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><label className="classification-option"><input type="checkbox" checked={customEnabled} onChange={e=>{setCustomEnabled(e.target.checked);setSelected(null)}}/> Enable example custom purchase-order rule</label></div>
 <div className="play-grid">
 <div className="document-area"><p className="panel-label">SOURCE DOCUMENT · PAGE 1 (ILLUSTRATION)</p><div className="extraction-paper" aria-label="Synthetic classification source"><div className="paper-title"><div><strong>Document sample</strong><small>{sample.filename}</small></div><Tag>Sample</Tag></div><div className="classification-lines">{sample.lines.map(line=><div key={line.id} className="paper-field" data-evidence={line.id} data-highlighted={selectedEvidence?.id===line.id}><small>Line {line.id.slice(1)}</small><strong>{line.text}</strong></div>)}</div><small className="paper-note">Fixed fictional text, not an uploaded or OCR-processed file.</small></div><p className="source-selection" aria-live="polite">{selectedEvidence?'Highlighted source: '+selectedEvidence.text:'Select a matched indicator to highlight its source.'}</p></div>
 <div className="result-area"><p className="panel-label">ILLUSTRATIVE RULE RESULT</p><div className="classification-result" aria-live="polite"><Tag tone={review?'planned':'success'}>{review?'Needs review':'Recognized example'}</Tag><h3>{classLabels[result.classId]}</h3><p>{result.reason}</p></div><div className="classification-evidence"><h3>Matched source indicators</h3>{result.evidence.length?<div className="field-list">{result.evidence.map(line=><button type="button" key={line.id} className="field-button" aria-pressed={selectedEvidence?.id===line.id} onClick={()=>setSelected(line.id)}><span><small>Line {line.id.slice(1)}</small><strong>{line.text}</strong></span><span className="field-evidence">Page 1</span></button>)}</div>:<p className="evidence-note">No complete rule matched. No class is assumed.</p>}</div><div className="evidence-note classification-route"><strong>Next route: {review?'Manual review':'Extraction preview'}</strong><p>{review?'The example remains in review; no unsupported extraction or custom schema is executed.':'The recognized example can continue to a separate synthetic extraction demonstration.'}</p>{review?<CTA href="/product/review" secondary>Explore review preview</CTA>:<CTA href="/product/extraction" secondary>Explore extraction preview</CTA>}</div><p className="muted">Local deterministic rules only. No model calls, confidence estimates, file upload or real job creation.</p></div>
 </div></div>
}
