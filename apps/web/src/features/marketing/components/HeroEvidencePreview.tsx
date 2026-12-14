'use client';
import {Icon} from '@/components/ui/Icon';
import {previewAdapter} from '@/demo/preview-adapter';
import {SampleSource,SampleFields} from './SampleEvidence';
import {useHeroAnimation} from './hero-animation';

export function HeroEvidencePreview(){
 const animation=useHeroAnimation();
 const {root,selected,mode,step,playing,select,resumeAfterInspection}=animation;
 const sample=previewAdapter.readSample('invoice');
 const field=sample.fields[selected];
 return <section ref={root} className="hero-product" aria-label="Interactive invoice preview" data-demo-mode={mode} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))resumeAfterInspection()}}>
   <div className="hero-product-toolbar">
     <div className="hero-product-name"><Icon name="document" size="feature"/><div><h2>Invoice extraction preview</h2><p>Fictional sample · No live processing</p></div></div>
   </div>
   <div className="hero-product-grid">
     <div className="hero-source"><p className="panel-label">SOURCE DOCUMENT</p><SampleSource sample={sample} selected={selected} walkthrough={playing}/></div>
     <div className="hero-fields">
       <p className="panel-label">EXTRACTED FIELDS</p>
       <p className="hero-field-hint">Select a field to trace its source.</p>
       <SampleFields sample={sample} selected={selected} onSelect={select} indices={[1,3,4]}/>
       <p className="hero-evidence-status" role="status" aria-live={playing?'off':'polite'}><Icon name="review"/><span>Source highlight: <strong>{field.label}</strong> · Page 1</span></p>
       <div className="hero-demo-progress"><div className="hero-demo-progress-label"><span>{mode==='manual'?'Manual inspection':mode==='paused'?'Walkthrough paused':'Sample walkthrough'}</span><span>{step} / 3</span></div><div className="hero-demo-steps" aria-hidden="true">{[1,2,3].map(i=><span key={i} data-active={i<=step}/>)}</div></div>
       <p className="hero-field-hint">The full playground includes all fields, more document types and JSON.</p>
     </div>
   </div>
 </section>;
}
