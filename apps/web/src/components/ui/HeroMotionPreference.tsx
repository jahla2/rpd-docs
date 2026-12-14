'use client';
import {createContext,useContext,useState,type ReactNode} from 'react';

const HeroMotionContext=createContext<{disabled:boolean;toggle:()=>void}|null>(null);
export function HeroMotionProvider({children}:{children:ReactNode}){
 const [disabled,setDisabled]=useState(false);
 return <HeroMotionContext.Provider value={{disabled,toggle:()=>setDisabled(value=>!value)}}>{children}</HeroMotionContext.Provider>;
}
export function useHeroMotionDisabled(){return useContext(HeroMotionContext)?.disabled??false}
export function HeroMotionPreference(){
 const motion=useContext(HeroMotionContext);
 if(!motion)return null;
 return <button type="button" className="footer-motion-preference" aria-pressed={motion.disabled} onClick={motion.toggle}>Reduce motion</button>;
}
