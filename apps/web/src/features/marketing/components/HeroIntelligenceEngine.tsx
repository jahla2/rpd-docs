'use client';
import Link from 'next/link';
import {useEffect,useId,useRef,type CSSProperties} from 'react';
import {useHeroMotionDisabled} from '@/components/ui/HeroMotionPreference';
import {previewAdapter} from '@/demo/preview-adapter';

// Top to bottom: one 1.2-second illustrative phase per processing layer.
const stages=[
 {title:'Detect',description:'Detecting fields & layout',kind:'detect'},
 {title:'OCR',description:'Recognizing document text',kind:'ocr'},
 {title:'Tables',description:'Analyzing table structure',kind:'tables'},
 {title:'Validate',description:'Checking source evidence',kind:'validate'},
 {title:'JSON',description:'Assembling structured data',kind:'json'}
] as const;
const phaseDelay=(index:number)=>index===0?'0s':`${(index-5)*1.2}s`;
function LayerWork({kind}:{kind:typeof stages[number]['kind']}){
 return <svg className="engine-layer-work" viewBox="0 0 100 100" fill="none" focusable="false" strokeLinecap="round" strokeLinejoin="round">
  {kind==='detect'?<><path d="M12 28V12h16m44 0h16v16M12 72v16h16m44 0h16V72" stroke="currentColor" strokeWidth="3"/><rect x="16" y="36" width="25" height="14" rx="2" stroke="currentColor" strokeWidth="2"/><rect x="59" y="54" width="25" height="14" rx="2" stroke="currentColor" strokeWidth="2"/><path className="engine-work-sweep" d="M10 23h80" stroke="#F97316" strokeWidth="3"/></>:kind==='ocr'?<>{[0,1,2,3].map(i=><path key={i} className="engine-work-trace" d={`M15 ${23+i*17}h${i%2===0?68:48}`} stroke="currentColor" strokeWidth="5" style={{'--trace-offset':`${i*.045}s`} as CSSProperties}/>)}</>:kind==='tables'?<><rect x="14" y="20" width="72" height="60" rx="3" stroke="currentColor" strokeWidth="2"/><path d="M14 40h72M14 60h72M38 20v60M62 20v60" stroke="currentColor" strokeWidth="2"/>{[0,1,2].map(i=><rect key={i} className="engine-work-cell" x={16+i*24} y={42} width="20" height="16" rx="2" fill="#FB923C" style={{'--trace-offset':`${i*.07}s`} as CSSProperties}/>)}</>:kind==='validate'?<><circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="2"/><path className="engine-work-check" d="m33 50 11 12 24-26" stroke="#0F766E" strokeWidth="7" pathLength="1"/></>:<><path d="M32 22h-8v18l-10 10 10 10v18h8M68 22h8v18l10 10-10 10v18h-8" stroke="currentColor" strokeWidth="4"/>{[0,1,2].map(i=><rect key={i} className="engine-work-cell" x="37" y={27+i*18} width={i===1?26:18} height="8" rx="2" fill="#FB923C" style={{'--trace-offset':`${i*.07}s`} as CSSProperties}/>)}</>}
 </svg>
}
const layers=[-4.8,-2.4,0,2.4,4.8] as const;
const particles=Array.from({length:12},(_,i)=>({x:(i%4)*4,y:((i%6)-2.5)*9,delay:i*.055,orange:i%3!==2}));

function useEngineMotion(){
 const root=useRef<HTMLElement>(null);
 const disabled=useHeroMotionDisabled();
 useEffect(()=>{
  const figure=root.current;if(!figure)return;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(pointer: fine)');
  let visible=false;
  function resetPointer(){figure!.style.removeProperty('--engine-px');figure!.style.removeProperty('--engine-py')}
  function sync(){
   const blocked=disabled||media.matches||!('IntersectionObserver' in window);
   figure!.dataset.motion=blocked?'static':visible&&!document.hidden?'running':'paused';
   if(figure!.dataset.motion!=='running'||!fine.matches)resetPointer();
  }
  function move(event:PointerEvent){
   if(figure!.dataset.motion!=='running'||!fine.matches||event.pointerType==='touch')return;
   const box=figure!.getBoundingClientRect();
   figure!.style.setProperty('--engine-px',Math.max(-5,Math.min(5,((event.clientX-box.left)/box.width-.5)*10)).toFixed(2)+'deg');
   figure!.style.setProperty('--engine-py',Math.max(-4,Math.min(4,((event.clientY-box.top)/box.height-.5)*8)).toFixed(2)+'deg');
  }
  const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:0}):null;
  observer?.observe(figure);
  sync();media.addEventListener('change',sync);fine.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  figure.addEventListener('pointermove',move,{passive:true});figure.addEventListener('pointerleave',resetPointer);
  return ()=>{observer?.disconnect();media.removeEventListener('change',sync);fine.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);figure.removeEventListener('pointermove',move);figure.removeEventListener('pointerleave',resetPointer);resetPointer();figure.dataset.motion='static'};
 },[disabled]);
 return root;
}

export function HeroIntelligenceEngine(){
 const root=useEngineMotion();
 const id=useId();
 const sample=previewAdapter.readSample('invoice');
 const fields=[sample.fields[1],sample.fields[3],sample.fields[4]];
 return <figure ref={root} className="hero-engine" aria-labelledby={id+'-title'} aria-describedby={id+'-caption'} data-motion="static">
  <div className="engine-heading"><div className="engine-heading-label"><span className="engine-heading-dot" aria-hidden="true"/><h2 id={id+'-title'}>Document intelligence engine</h2></div><span className="engine-sample-label">Illustration</span></div>
  <div className="engine-scene" aria-hidden="true">
   <div className="engine-live-phase"><span className="engine-live-static">Five processing layers</span>{stages.map((stage,i)=><span key={stage.kind} className="engine-live-label" data-phase={stage.kind} style={{'--phase-delay':phaseDelay(i)} as CSSProperties}><span className="engine-live-dot"/>{stage.description}</span>)}</div>
   <svg className="engine-diagram" viewBox="0 0 800 500" fill="none" focusable="false">
    <defs>
     <pattern id={id+'-grid'} width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1" fill="#B9CCE8" opacity=".6"/></pattern>
     <radialGradient id={id+'-halo'}><stop stopColor="#D2E4FF" stopOpacity=".85"/><stop offset="1" stopColor="#F8FAFF" stopOpacity="0"/></radialGradient>
     <linearGradient id={id+'-beam'} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#F97316" stopOpacity="0"/><stop offset=".22" stopColor="#FB923C"/><stop offset=".78" stopColor="#F97316"/><stop offset="1" stopColor="#F97316" stopOpacity="0"/></linearGradient>
     <linearGradient id={id+'-flow'} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#93B6F7"/><stop offset=".5" stopColor="#F97316"/><stop offset="1" stopColor="#93B6F7"/></linearGradient>
     <linearGradient id={id+'-base'} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#EDF4FF"/><stop offset="1" stopColor="#DCE8FB"/></linearGradient>
    </defs>
    <rect width="800" height="500" rx="16" fill="#F8FAFF"/>
    <rect width="800" height="500" rx="16" fill={`url(#${id}-grid)`}/>
    <ellipse cx="400" cy="242" rx="286" ry="225" fill={`url(#${id}-halo)`}/>
    <g stroke="#B6CBEA" strokeWidth="1">
     <ellipse cx="400" cy="340" rx="134" ry="48" fill="#EDF3FC"/>
     <ellipse cx="400" cy="340" rx="108" ry="35" strokeDasharray="4 6"/>
     <path d="M400 369v13M394 376h12"/>
    </g>
    <g className="engine-orbit-dashes" stroke="#F59A55" strokeWidth="2" strokeLinecap="round" strokeDasharray="10 25"><ellipse cx="400" cy="340" rx="119" ry="40"/></g>
    <g stroke="#AEC5E9" strokeDasharray="4 6" strokeWidth="1.5">
     <path d="M235 217C285 217 302 188 346 188M235 262C286 262 302 281 346 281M458 188C504 188 520 217 559 217M458 281C504 281 520 262 559 262"/>
    </g>
    <path className="engine-flow-in" d="M235 240C280 240 303 240 348 240" stroke={`url(#${id}-flow)`} strokeWidth="3" strokeDasharray="6 9"/>
    <path className="engine-flow-out" d="M452 240C496 240 519 240 562 240" stroke={`url(#${id}-flow)`} strokeWidth="3" strokeDasharray="6 9"/>
    <g className="engine-document">
     <g transform="translate(38 104) rotate(-8 100 132)"><rect width="198" height="264" rx="10" fill="#E0EBFA" stroke="#B8CBE7"/><path d="M20 28h96M20 45h140M20 62h95" stroke="#B8CBE7" strokeWidth="4" strokeLinecap="round"/></g>
     <g transform="translate(49 100) rotate(-3 100 132)"><rect width="198" height="264" rx="10" fill="#EFF5FF" stroke="#C1D2EB"/></g>
     <g transform="translate(57 96)">
      <rect x="4" y="7" width="198" height="264" rx="10" fill="#D9E4F6" opacity=".65"/>
      <rect width="198" height="264" rx="10" fill="#FFFFFF" stroke="#B7CBE7"/>
      <rect x="15" y="16" width="26" height="29" rx="5" fill="#E8EEFF"/>
      <path d="M22 23h9l4 4v12H22zM31 23v5h4M25 32h7M25 36h5" stroke="#2855D9" strokeWidth="1.4" strokeLinejoin="round"/>
      <text x="50" y="29" fill="#172033" fontSize="15" fontWeight="750">INVOICE</text>
      <text x="50" y="43" fill="#53627A" fontSize="8.5" fontWeight="600">SAMPLE RECORD</text>
      <text x="16" y="65" fontSize="11" fill="#53627A">{sample.issuer}</text>
      <path d="M16 75h166" stroke="#DCE3ED"/>
      {fields.map((field,i)=><g key={field.key} transform={`translate(15 ${85+i*49})`}>
       <rect className={'engine-source-highlight engine-source-highlight-'+i} width="168" height="41" rx="5" fill="#FFF0E2" stroke="#FDBA74"/>
       <text x="9" y="14" fill="#53627A" fontSize="10">{field.label}</text>
       <text x="9" y="31" fill="#172033" fontSize="14" fontWeight="700">{field.value}</text>
      </g>)}
      <path d="M15 239h168" stroke="#DCE3ED"/>
      <text x="15" y="253" fill="#53627A" fontSize="8.5">Synthetic document</text>
      <g className="engine-scan"><rect x="-6" y="81" width="210" height="18" rx="5" fill="#FB923C" opacity=".16"/><path d="M-8 91h214" stroke={`url(#${id}-beam)`} strokeWidth="3" strokeLinecap="round"/></g>
     </g>
    </g>
    <g className="engine-particles">
     {particles.map((particle,i)=><circle key={'in'+i} className="engine-particle-in" cx={246+particle.x} cy={240+particle.y} r={i%3===0?4:2.6} fill={particle.orange?'#F97316':'#4387F5'} style={{'--particle-delay':`${particle.delay}s`,'--particle-y':`${-particle.y*.65}px`} as CSSProperties}/>)}
     {particles.map((particle,i)=><rect key={'out'+i} className="engine-particle-out" x={449+particle.x} y={237+particle.y} width={i%3===0?7:5} height={i%3===0?7:5} rx="1.5" fill={particle.orange?'#F97316':'#4387F5'} style={{'--particle-delay':`${particle.delay}s`,'--particle-y':`${particle.y*.6}px`} as CSSProperties}/>)}
    </g>
    <g className="engine-flat-core">
     {[0,1,2,3,4].map(i=><g key={i} transform={`translate(0 ${i*16})`}><path d="M400 139 477 181 400 224 323 181z" fill={`url(#${id}-base)`} stroke="#719BEA"/><path d="M323 181 400 224 477 181v9l-77 43-77-43z" fill="#6490E4" stroke="#719BEA"/></g>)}
     <path d="M365 211 400 191 435 211 400 231z" fill="#F97316" opacity=".7"/>
    </g>
    <g transform="translate(549 105)"><g className="engine-output">
     <rect x="4" y="7" width="218" height="250" rx="11" fill="#C8D7ED" opacity=".6"/>
     <rect width="218" height="250" rx="11" fill="#111D32" stroke="#2D4267"/>
     <path d="M0 35h218" stroke="#314664"/>
     <circle cx="15" cy="18" r="3" fill="#7BA4F8"/><circle cx="25" cy="18" r="3" fill="#F97316"/>
     <text x="38" y="22" fontSize="11" fill="#E1EAFF" fontWeight="650" fontFamily="var(--font-mono)">output.json</text>
     <text x="16" y="56" fontSize="12" fill="#E1EAFF" fontFamily="var(--font-mono)">{'{'}</text>
     {fields.map((field,i)=><g key={field.key} transform={`translate(10 ${65+i*47})`}>
      <rect className={'engine-output-highlight engine-output-highlight-'+i} width="198" height="40" rx="5" fill="#283D5A" stroke="#F59A55" strokeOpacity=".7"/>
      <text x="10" y="15" fill="#9EC5FF" fontFamily="var(--font-mono)" fontSize="11">{JSON.stringify(field.key)+':'}</text>
      <text x="10" y="31" fill="#FFD3A8" fontFamily="var(--font-mono)" fontSize="12">{JSON.stringify(field.value)+(i<fields.length-1?',':'')}</text>
     </g>)}
     <text x="16" y="222" fontSize="12" fill="#E1EAFF" fontFamily="var(--font-mono)">{'}'}</text>
     <g className="engine-result-indicator"><circle cx="199" cy="226" r="8" fill="#0F766E"/><path d="m195 226 3 3 5-6" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></g>
    </g></g>
    <g textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="1" fill="#53627A">
     <text x="150" y="408">SOURCE DOCUMENT</text><text x="400" y="408" fill="#2855D9">RPD ENGINE</text><text x="658" y="408">STRUCTURED DATA</text>
    </g>
    <g textAnchor="middle" fontSize="10" fill="#53627A"><text x="150" y="426">Synthetic input</text><text x="400" y="426">OCR · layout · evidence</text><text x="658" y="426">Illustrative result</text></g>
    <path d="M52 453h696" stroke="#DCE3ED"/>
    <g fontSize="10" fontWeight="600" fill="#53627A"><circle cx="63" cy="474" r="4" fill="#F97316"/><text x="74" y="478">Extraction &amp; data flow</text><circle cx="235" cy="474" r="4" fill="#4387F5"/><text x="246" y="478">Processing layers</text><circle cx="391" cy="474" r="4" fill="#0F766E"/><text x="402" y="478">Evidence check (illustrative)</text></g>
   </svg>
   <div className="engine-camera"><div className="engine-core"><div className="engine-stack">
    {layers.map((depth,i)=>{const phaseIndex=4-i,stage=stages[phaseIndex];return <div key={depth} className={'engine-slab engine-slab-'+i} data-layer={stage.kind} style={{'--slab-depth':depth,'--phase-delay':phaseDelay(phaseIndex)} as CSSProperties}><div className="engine-slab-top"><div className="engine-slab-grid"/><LayerWork kind={stage.kind}/>{i===4&&<div className="engine-chip"><span>RPD</span><i/><i/><i/></div>}</div><div className="engine-slab-front"><span className="engine-layer-edge"/></div><div className="engine-slab-side"><span className="engine-layer-edge"/></div></div>})}
    <div className="engine-energy-core"/>
   </div></div></div>
  </div>
  <div className="engine-timeline" aria-hidden="true">{stages.map((stage,i)=><div key={stage.title} className="engine-stage" style={{'--stage-delay':phaseDelay(i)} as CSSProperties}><span className="engine-stage-track"/><span className="engine-stage-label"><span className="engine-stage-number">0{i+1}</span>{stage.title}</span></div>)}</div>
  <figcaption id={id+'-caption'} className="engine-caption"><strong>From document to structured data.</strong> A fictional sample illustrates field detection, OCR, table analysis, source validation and structured output. No live processing or measured runtime.</figcaption>
  <Link className="engine-try-link" href="/playground">Explore the extraction sample <span aria-hidden="true">→</span></Link>
 </figure>
}
