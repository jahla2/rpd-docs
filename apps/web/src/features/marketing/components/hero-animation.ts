'use client';

import {useEffect,useRef,useState} from 'react';

const fieldOrder=[1,3,4] as const;
const stepMs=2100;
type Mode='ready'|'playing'|'paused'|'finished'|'manual';

// Finite, local fixture walkthrough. Never models the timing of an actual OCR job.
export function useHeroAnimation(){
 const root=useRef<HTMLElement>(null);
 const interacted=useRef(false);
 const [selected,setSelected]=useState<number>(4);
 const [mode,setMode]=useState<Mode>('ready');
 const [visible,setVisible]=useState(false);
 const [reduced,setReduced]=useState(false);
 const [tabVisible,setTabVisible]=useState(true);

 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  function onMotion(){setReduced(media.matches);if(media.matches){interacted.current=true;setMode(m=>m==='playing'||m==='ready'?'paused':m)}}
  function onVisibility(){setTabVisible(!document.hidden)}
  onMotion();onVisibility();
  media.addEventListener('change',onMotion);
  document.addEventListener('visibilitychange',onVisibility);
  const observer=new IntersectionObserver(([entry])=>{
   const inView=entry.isIntersecting&&entry.intersectionRatio>=.25;
   setVisible(inView);
   if(inView&&!media.matches&&!document.hidden&&!interacted.current){
    interacted.current=true;setSelected(fieldOrder[0]);setMode('playing');
   }
  },{threshold:[0,.25]});
  if(root.current)observer.observe(root.current);
  return ()=>{observer.disconnect();media.removeEventListener('change',onMotion);document.removeEventListener('visibilitychange',onVisibility)};
 },[]);

 useEffect(()=>{
  if(mode!=='playing'||!visible||!tabVisible)return;
  const index=fieldOrder.findIndex(field=>field===selected);
  const timer=window.setTimeout(()=>{
   if(index<fieldOrder.length-1)setSelected(fieldOrder[index+1]);
   else setMode('finished');
  },stepMs);
  return ()=>window.clearTimeout(timer);
 },[mode,selected,visible,tabVisible]);

 useEffect(()=>{
  if(mode!=='playing'||!visible||!tabVisible||reduced||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const scan=root.current?.querySelector<SVGLineElement>('.hero-scan-line');
  const field=root.current?.querySelector<HTMLButtonElement>('.hero-fields .field-button[aria-pressed="true"]');
  if(!scan?.animate||!field?.animate)return;
  // Animate only the decorative scanner and inset outline; text stays visible.
  const beam=scan.animate([
   {transform:'translateY(-23px)',opacity:0},
   {opacity:.9,offset:.18},
   {transform:'translateY(0px)',opacity:.85,offset:.82},
   {transform:'translateY(0px)',opacity:0}
  ],{duration:800,easing:'ease-in-out'});
  const pulse=field.animate([
   {boxShadow:'inset 0 0 0 0px transparent'},
   {boxShadow:'inset 0 0 0 2px var(--primary)'},
   {boxShadow:'inset 0 0 0 0px transparent'}
  ],{duration:480,delay:650,easing:'ease-out'});
  return ()=>{beam.cancel();pulse.cancel()};
 },[mode,selected,visible,tabVisible,reduced]);

 function select(index:number){interacted.current=true;setMode('manual');setSelected(index)}
 function pause(){interacted.current=true;setMode('paused')}
 function replay(){interacted.current=true;setSelected(fieldOrder[0]);setMode('playing')}
 const step=fieldOrder.findIndex(field=>field===selected)+1;
 return {root,selected,mode,step,playing:mode==='playing',select,pause,replay};
}
