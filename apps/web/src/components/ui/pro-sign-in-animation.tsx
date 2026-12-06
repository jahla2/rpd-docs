'use client';
import {Fragment,useEffect,useId,useRef} from 'react';

// Adapted from the supplied Floo.design ring/parallax concept.
// Finite entrance animation; no continuous idle JS work or external assets.
const ringSizes=[300,372,452,542,644,758,884,1000] as const;
export function AccountPortal(){
 const root=useRef<HTMLDivElement>(null);
 const gradient=useId();
 useEffect(()=>{
  const portal=root.current;if(!portal)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer=window.matchMedia('(pointer: fine)');
  let frame=0,px=0,py=0,targetX=0,targetY=0,enabled=false;
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0}
  function draw(){
   frame=0;if(!enabled)return;
   px+=(targetX-px)*.12;py+=(targetY-py)*.12;
   portal!.style.setProperty('--portal-x',px.toFixed(2)+'px');
   portal!.style.setProperty('--portal-y',py.toFixed(2)+'px');
   if(Math.abs(targetX-px)+Math.abs(targetY-py)>.05)frame=requestAnimationFrame(draw);
  }
  function move(event:PointerEvent){if(!enabled||event.pointerType==='touch')return;targetX=(event.clientX/window.innerWidth*2-1)*-14;targetY=(event.clientY/window.innerHeight*2-1)*-10;if(!frame)frame=requestAnimationFrame(draw)}
  function sync(){enabled=!motion.matches&&pointer.matches&&!document.hidden;if(!enabled){stop();px=py=targetX=targetY=0;portal!.style.removeProperty('--portal-x');portal!.style.removeProperty('--portal-y')}}
  sync();motion.addEventListener('change',sync);pointer.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);window.addEventListener('pointermove',move,{passive:true});
  return ()=>{stop();motion.removeEventListener('change',sync);pointer.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);window.removeEventListener('pointermove',move)};
 },[]);
 return <div ref={root} className="account-portal" aria-hidden="true">
  <div className="account-portal-glow"/>
  <svg className="account-portal-rings" viewBox="0 0 2000 2000" focusable="false">
   <defs><linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="300" y1="300" x2="1700" y2="1700"><stop stopColor="#02EEFF"/><stop offset=".55" stopColor="#7FA0FF"/><stop offset="1" stopColor="#4B64BF"/></linearGradient></defs>
   <circle className="account-portal-wave" cx="1000" cy="1000" r="300"/>
   {ringSizes.map((radius,index)=>{const length=9+(index%3)*5;return <Fragment key={radius}><circle className="account-ring-base" cx="1000" cy="1000" r={radius}/><circle className="account-ring-arc" cx="1000" cy="1000" r={radius} pathLength="100" stroke={`url(#${gradient})`} strokeDasharray={`${length} ${100-length}`} style={{transform:`rotate(${index*47}deg)`,animationDelay:`${index*65}ms`}}/></Fragment>})}
  </svg>
 </div>;
}
