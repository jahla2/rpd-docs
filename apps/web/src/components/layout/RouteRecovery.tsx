'use client';
import {useEffect,useRef} from 'react';
import {Button} from '@/components/ui/controls';
import {CTA} from '@/components/ui/primitives';
export function RouteRecovery({reset}:{reset:()=>void}){
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{heading.current?.focus()},[]);
 return <main id="main" tabIndex={-1} className="container placeholder"><h1 ref={heading} tabIndex={-1}>Something went wrong.</h1><p>The preview could not load. No data was submitted.</p><div className="actions"><Button onClick={reset}>Try again</Button><CTA href="/" secondary>Return to home</CTA></div></main>
}
