'use client';
import {useEffect,useRef} from 'react';
import {useHeroMotionDisabled} from '@/components/ui/HeroMotionPreference';

// Progressive enhancement: server-rendered content is always visible.
// Animate only individual content blocks, not section containers or nested controls.
const groupSelector='.grid, .steps, .finance-grid, .developer-grid, .faq-list';
function revealTargets(main:HTMLElement){
 const targets: {element:HTMLElement;delay:number}[]=[];
 for(const section of main.querySelectorAll<HTMLElement>('section[data-section]')){
  const id=section.dataset.section;
  if(!id||!/^L(?:0[3-9]|1[0-5])$/.test(id))continue;
  const container=section.querySelector<HTMLElement>(':scope > .container');
  if(!container)continue;
  for(const child of Array.from(container.children)){
   if(!(child instanceof HTMLElement))continue;
   if(child.matches(groupSelector)){
    Array.from(child.children).forEach((item,index)=>{
     if(item instanceof HTMLElement)targets.push({element:item,delay:Math.min(index,4)*60});
    });
   }else targets.push({element:child,delay:0});
  }
 }
 return targets;
}

export function LandingScrollReveal(){
 const disabled=useHeroMotionDisabled();
 const seen=useRef(new WeakSet<HTMLElement>());
 useEffect(()=>{
  const main=document.querySelector<HTMLElement>('main#main');
  if(!main||!('IntersectionObserver' in window)||typeof Element.prototype.animate!=='function')return;
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const animations=new Map<HTMLElement,Animation>();
  let observer:IntersectionObserver|undefined;
  function cancelAll(){for(const animation of animations.values())animation.cancel();animations.clear()}
  function disconnect(){observer?.disconnect();observer=undefined;cancelAll()}
  function connect(){
   disconnect();
   if(disabled||media.matches||document.hidden)return;
   const targets=revealTargets(main!);
   const delays=new Map(targets.map(({element,delay})=>[element,delay]));
   observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
     if(!entry.isIntersecting)continue;
     const element=entry.target as HTMLElement;
     observer?.unobserve(element);
     if(seen.current.has(element))continue;
     seen.current.add(element);
     if(disabled||media.matches||document.hidden||element.contains(document.activeElement))continue;
     const animation=element.animate(
      [{opacity:.72,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:520,delay:delays.get(element)??0,easing:'cubic-bezier(.2,.65,.3,1)',fill:'none'}
     );
     element.dataset.scrollRevealed='true';
     animations.set(element,animation);
     animation.onfinish=()=>{animations.delete(element)};
    }
   },{threshold:0,rootMargin:'0px 0px -16px 0px'});
   for(const {element} of targets){
    if(seen.current.has(element))continue;
    const rect=element.getBoundingClientRect();
    // Do not flash or reposition already visible content on hydration, deep links or resume.
    if(rect.top<window.innerHeight-16&&rect.bottom>0){seen.current.add(element);continue}
    observer.observe(element);
   }
  }
  function focus(event:FocusEvent){
   if(!(event.target instanceof Node))return;
   for(const [element,animation] of animations){
    if(element.contains(event.target)){animation.cancel();animations.delete(element)}
   }
  }
  connect();media.addEventListener('change',connect);document.addEventListener('visibilitychange',connect);main.addEventListener('focusin',focus);
  return ()=>{disconnect();media.removeEventListener('change',connect);document.removeEventListener('visibilitychange',connect);main.removeEventListener('focusin',focus)};
 },[disabled]);
 return null;
}
