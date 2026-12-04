'use client';
import {useState} from 'react';
import {Icon} from '@/components/ui/Icon';
import {previewAdapter} from '@/demo/preview-adapter';
import {SampleSource,SampleFields} from './SampleEvidence';

export function HeroEvidencePreview(){
 const [selected,setSelected]=useState(4);
 const sample=previewAdapter.readSample('invoice');
 const field=sample.fields[selected];
 return <section className="hero-product" aria-label="Interactive invoice preview">
   <div className="hero-product-toolbar">
     <div className="hero-product-name"><Icon name="document" size="feature"/><div><h2>Invoice extraction preview</h2><p>Fictional sample · No live processing</p></div></div>
     <span className="hero-product-context">Page 1 of 1</span>
   </div>
   <div className="hero-product-grid">
     <div className="hero-source"><p className="panel-label">SOURCE DOCUMENT</p><SampleSource sample={sample} selected={selected}/></div>
     <div className="hero-fields">
       <p className="panel-label">EXTRACTED FIELDS</p>
       <p className="hero-field-hint">Select a field to trace its source.</p>
       <SampleFields sample={sample} selected={selected} onSelect={setSelected} indices={[1,3,4]} preview/>
       <p className="hero-evidence-status" role="status"><Icon name="review"/><span>Source highlight: <strong>{field.label}</strong> · Page 1</span></p>
       <p className="hero-field-hint">The full playground includes all fields, more document types and JSON.</p>
     </div>
   </div>
 </section>;
}
