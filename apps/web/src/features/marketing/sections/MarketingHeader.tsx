'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Brand, CTA, PreviewNotice } from '@/components/ui/primitives';
import { navGroups, navigationStatus } from '../navigation';

function NavChevron(){
 return <svg className="nav-chevron" aria-hidden="true" focusable="false" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>;
}

export function MarketingHeader(){
 const pathname=usePathname();
 const [open,setOpen]=useState(false);
 const [active,setActive]=useState<string|null>(null);
 const desktopNav=useRef<HTMLElement>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const mobileTrigger=useRef<HTMLButtonElement>(null);

 function closeMobile(restoreFocus=true){
   dialog.current?.close();
   setOpen(false);
   if(restoreFocus)mobileTrigger.current?.focus();
 }
 function closeDesktop(){setActive(null)}
 useEffect(()=>{
   // Close only when a genuine outside interaction occurs. Do not unmount
   // the link during the blur/pointerdown sequence preceding its click.
   function outside(event:Event){
     if(event.target instanceof Node&&!desktopNav.current?.contains(event.target))setActive(null);
   }
   const desktop=window.matchMedia('(min-width: 1024px)');
   function resize(){setActive(null);if(desktop.matches&&dialog.current?.open){dialog.current.close();setOpen(false)}}
   document.addEventListener('pointerdown',outside);
   document.addEventListener('focusin',outside);
   desktop.addEventListener('change',resize);
   return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('focusin',outside);desktop.removeEventListener('change',resize)};
 },[]);
 return <header data-section="L01" className="marketing-header">
   <PreviewNotice/>
   <div className="container nav-bar">
    <Brand/>
    <nav ref={desktopNav} className="desktop-nav" aria-label="Main navigation"
      onKeyDown={event=>{if(event.key==='Escape'&&active){event.preventDefault();desktopNav.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus();closeDesktop()}}}>
      {navGroups.map((group,index)=>{
        const panelId='desktop-nav-panel-'+index;
        return <div className="nav-group" key={group.label}>
          <button type="button" className="nav-trigger" aria-expanded={active===group.label} aria-controls={panelId}
            onClick={()=>setActive(previous=>previous===group.label?null:group.label)}>{group.label}<NavChevron/></button>
          <div className="nav-panel" id={panelId} hidden={active!==group.label} inert={active!==group.label} aria-hidden={active!==group.label}>
            {group.links.map(([name,url])=><Link key={url} href={url} aria-label={name} aria-current={pathname===url?'page':undefined} onNavigate={closeDesktop}>
              {name}<small aria-hidden="true">{navigationStatus(url)}</small>
            </Link>)}
          </div>
        </div>;
      })}
      <Link href="/pricing" aria-current={pathname==='/pricing'?'page':undefined} onNavigate={closeDesktop}>Pricing</Link>
    </nav>
    <div className="nav-actions"><Link href="/login" aria-current={pathname==='/login'?'page':undefined}>Sign in</Link><CTA href="/#playground">Get started</CTA></div>
    <button type="button" ref={mobileTrigger} className="mobile-toggle button button-secondary" aria-expanded={open} aria-controls="mobile-menu" onClick={()=>{dialog.current?.showModal();setOpen(true)}}>Menu <span aria-hidden="true">☰</span></button>
    <dialog ref={dialog} id="mobile-menu" className="mobile-drawer" aria-label="Mobile navigation" onCancel={event=>{event.preventDefault();closeMobile()}} onClose={()=>setOpen(false)}>
      <div className="drawer-top"><Link className="brand" href="/" aria-label="RPD Docs home" onNavigate={()=>closeMobile(false)}>rpd.docs</Link><button type="button" className="button button-secondary" onClick={()=>closeMobile()}>Close</button></div>
      <nav aria-label="Mobile menu">
       {navGroups.map(group=><details key={group.label}><summary>{group.label}<NavChevron/></summary>{group.links.map(([name,url])=><Link key={url} href={url} aria-current={pathname===url?'page':undefined} onNavigate={()=>closeMobile(false)}>{name}</Link>)}</details>)}
       <Link href="/pricing" aria-current={pathname==='/pricing'?'page':undefined} onNavigate={()=>closeMobile(false)}>Pricing</Link>
       <Link href="/login" onNavigate={()=>closeMobile(false)}>Sign in</Link>
       <Link className="button button-primary" href="/#playground" onNavigate={()=>closeMobile(false)}>Get started</Link>
      </nav>
    </dialog>
   </div>
 </header>;
}
