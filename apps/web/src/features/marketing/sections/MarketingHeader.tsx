'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Brand, CTA, PreviewNotice } from '@/components/ui/primitives';
import { navGroups } from '../navigation';
export function MarketingHeader(){
 const [open,setOpen]=useState(false);
 const [active,setActive]=useState<string|null>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const trigger=useRef<HTMLButtonElement>(null);
 function close(){dialog.current?.close();setOpen(false);trigger.current?.focus()}
 useEffect(()=>{const desktop=window.matchMedia('(min-width: 1024px)');function onResize(){if(desktop.matches&&dialog.current?.open){dialog.current.close();setOpen(false)}}desktop.addEventListener('change',onResize);return()=>desktop.removeEventListener('change',onResize)},[]);
 return <header data-section="L01" className="marketing-header"><PreviewNotice/><div className="container nav-bar"><Brand/>
 <nav className="desktop-nav" aria-label="Main navigation" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setActive(null)}} onKeyDown={e=>{if(e.key==='Escape'){setActive(null);(e.currentTarget.querySelector('button[aria-expanded="true"]') as HTMLButtonElement|null)?.focus()}}}>
 {navGroups.map(g=><div className="nav-group" key={g.label}><button className="nav-trigger" aria-expanded={active===g.label} onClick={()=>setActive(active===g.label?null:g.label)}>{g.label}<span aria-hidden="true">⌄</span></button>{active===g.label&&<div className="nav-panel">{g.links.map(([name,url])=><Link key={url} href={url} onClick={()=>setActive(null)}>{name}<small>{url.includes('#')?'Landing page':'Preview page'}</small></Link>)}</div>}</div>)}
 <Link href="/pricing">Pricing</Link></nav><div className="nav-actions"><Link href="/login">Sign in</Link><CTA href="/#playground">Get started</CTA></div>
 <button ref={trigger} className="mobile-toggle button button-secondary" aria-expanded={open} aria-controls="mobile-menu" onClick={()=>{dialog.current?.showModal();setOpen(true)}}>Menu <span aria-hidden="true">☰</span></button>
 <dialog ref={dialog} id="mobile-menu" className="mobile-drawer" aria-label="Mobile navigation" onCancel={e=>{e.preventDefault();close()}} onClose={()=>setOpen(false)}><div className="drawer-top"><Brand/><button className="button button-secondary" onClick={close}>Close</button></div><nav aria-label="Mobile menu">{navGroups.map(g=><details key={g.label}><summary>{g.label}</summary>{g.links.map(([name,url])=><Link key={url} href={url} onClick={close}>{name}</Link>)}</details>)}<Link href="/pricing" onClick={close}>Pricing</Link><Link href="/login" onClick={close}>Sign in</Link><CTA href="/#playground" onClick={close}>Get started</CTA></nav></dialog>
 </div></header>
}
