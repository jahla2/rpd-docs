'use client';
import {Icon} from '@/components/ui/Icon';
import {Button} from '@/components/ui/controls';
import {previewAdapter} from '@/demo/preview-adapter';
import {SampleSource,SampleFields} from './SampleEvidence';
import {useHeroAnimation} from './hero-animation';

export function HeroEvidencePreview(){
 const animation=useHeroAnimation();
 const {root,selected,mode,step,playing,select,pause,replay}=animation;
 const sample=previewAdapter.readSample('invoice');
 const field=sample.fields[selected];
 return <section ref={root} className="hero-product" aria-label="Interactive invoice preview" data-demo-mode={mode}>
   <div className="hero-product-toolbar">
     <div className="hero-product-name"><Icon name="document" size="feature"/><div><h2>Invoice extraction preview</h2><p>Fictional sample · No live processing</p></div></div>
     <div className="hero-demo-controls"><span className="hero-product-context">Page 1 of 1</span><Button variant="secondary" className="hero-demo-control" onClick={playing?pause:replay}><Icon name={playing?'pause':'play'}/>{playing?'Pause demo':'Replay demo'}</Button></div>
   </div>
   <div className="hero-product-grid">
     <div className="hero-source"><p className="panel-label">SOURCE DOCUMENT</p><SampleSource sample={sample} selected={selected} walkthrough={playing}/></div>
     <div className="hero-fields">
       <p className="panel-label">EXTRACTED FIELDS</p>
       <p className="hero-field-hint">Select a field to trace its source.</p>
       <SampleFields sample={sample} selected={selected} onSelect={select} indices={[1,3,4]}/>
       <p className="hero-evidence-status" role="status" aria-live={playing?'off':'polite'}><Icon name="review"/><span>Source highlight: <strong>{field.label}</strong> · Page 1</span></p>
       <div className="hero-demo-progress"><div className="hero-demo-progress-label"><span>{mode==='finished'?'Walkthrough complete':mode==='manual'?'Manual inspection':mode==='paused'?'Walkthrough paused':playing?'Sample walkthrough':'Sample walkthrough'}</span><span>{step} / 3</span></div><div className="hero-demo-steps" aria-hidden="true">{[1,2,3].map(i=><span key={i} data-active={i<=step}/>)}</div></div>
       <p className="hero-field-hint">The full playground includes all fields, more document types and JSON.</p>
     </div>
   </div>
 </section>;
}
