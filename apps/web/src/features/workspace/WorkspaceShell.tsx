'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Brand,Tag} from '@/components/ui/primitives';
import {Button,Input,Select} from '@/components/ui/controls';
import {Dialog} from '@/components/ui/Dialog';
import {WorkspaceContext} from './WorkspaceContext';
import type {DemoWorkspace} from '@/demo/dashboard';
import {findWorkspaceDestination,searchWorkspace,workspaceGroups} from './navigation';

function WorkspaceNav({path,onNavigate}:{path:string;onNavigate?:()=>void}){
 return <nav className="workspace-nav" aria-label="Workspace navigation">{workspaceGroups.map(group=><div key={group.label} className="workspace-nav-group"><p className="workspace-group-label">{group.label}</p>{group.items.map(item=><Link key={item.path} href={item.path} aria-label={item.label} aria-current={path===item.path?'page':undefined} title={item.label} onClick={onNavigate}><span className="workspace-nav-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" focusable="false"><rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d={item.path==='/app'?'M8 12h8M12 8v8':item.path==='/docs'?'M8 8h8M8 12h8M8 16h5':'M8 9h8M8 14h6'} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg></span><span className="workspace-nav-label">{item.label}</span></Link>)}</div>)}</nav>
}
export function WorkspaceShell({children}:{children:ReactNode}){
 const path=usePathname();const studio=path.startsWith('/app/documents/');const navPath=studio?'/app/documents':path;const current=findWorkspaceDestination(navPath);
 const [collapsed,setCollapsed]=useState(false);
 const [workspace,setWorkspace]=useState<DemoWorkspace>('demo-finance');
 const [query,setQuery]=useState('');
 const drawer=useRef<HTMLDialogElement>(null);
 const drawerTrigger=useRef<HTMLButtonElement>(null);
 const closeDrawerButton=useRef<HTMLButtonElement>(null);
 const previousPath=useRef(path);
 const drawerNavigating=useRef(false);
 const matches=searchWorkspace(query);
 function closeDrawer(){drawer.current?.close()}
 function navigateDrawer(){drawerNavigating.current=true;closeDrawer()}
 useEffect(()=>{
  const media=matchMedia('(min-width:1024px)');
  function resize(){if(media.matches)drawer.current?.close()}
  media.addEventListener('change',resize);return ()=>media.removeEventListener('change',resize);
 },[]);
 useEffect(()=>{
  if(previousPath.current!==path){previousPath.current=path;drawer.current?.close();document.getElementById('workspace-title')?.focus()}
 },[path]);
 return <div className={'workspace-shell'+(collapsed?' workspace-collapsed':'')}>
  <aside className="workspace-sidebar"><div className="workspace-brand"><Brand/></div><div className="workspace-sidebar-control"><Button variant="secondary" aria-label={collapsed?'Expand sidebar':'Collapse sidebar'} aria-expanded={!collapsed} onClick={()=>setCollapsed(value=>!value)}><svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24"><path d={collapsed?'m9 6 6 6-6 6':'m15 6-6 6 6 6'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg><span className="workspace-nav-label">Collapse</span></Button></div><WorkspaceNav path={navPath}/></aside>
  <div className="workspace-body">
   <header className="workspace-header"><div className="workspace-header-top">
    <button ref={drawerTrigger} type="button" className="button button-secondary workspace-mobile-toggle" aria-haspopup="dialog" onClick={()=>{drawerNavigating.current=false;drawer.current?.showModal();closeDrawerButton.current?.focus()}}>Menu</button>
    <nav aria-label="Breadcrumb" className="workspace-breadcrumb"><Link href="/app">Workspace</Link><span aria-hidden="true">/</span><span aria-current="page">{studio?'Documents / Studio':current?.label??'Overview'}</span></nav>
    <div className="workspace-header-actions">
     <Dialog triggerLabel="Search" title="Search workspace pages"><div className="workspace-search"><label htmlFor="workspace-search">Find a module</label><Input id="workspace-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search module names" autoComplete="off"/><p role="status">{query.trim()?matches.length+' matching pages':'Type to find a module.'}</p>{matches.length>0&&<ul>{matches.map(item=><li key={item.path}><Link href={item.path} onClick={e=>{e.currentTarget.closest('dialog')?.close();setQuery('')}}>{item.label}</Link></li>)}</ul>}</div></Dialog>
     <Dialog triggerLabel="Notifications" title="Notifications preview"><p>No sample notifications. Live notification delivery is unavailable.</p></Dialog>
     <Dialog triggerLabel="Upload" title="Upload preview"><p>Open the Documents library to try the synthetic batch. No file can be selected or transferred in this preview.</p><div className="actions"><Link href="/app/documents" onClick={e=>e.currentTarget.closest('dialog')?.close()}>Go to Documents preview</Link></div></Dialog>
     <Dialog triggerLabel="Account" title="Demo account"><p>Fictional workspace visitor. No account or session exists.</p><div className="actions"><Link href="/" onClick={e=>e.currentTarget.closest('dialog')?.close()}>Return to website</Link></div></Dialog>
    </div>
   </div><div className="workspace-context"><div className="workspace-selector"><label htmlFor="workspace-choice">Workspace</label><Select id="workspace-choice" value={workspace} onChange={e=>setWorkspace(e.target.value==='demo-operations'?'demo-operations':'demo-finance')}><option value="demo-finance">Demo Finance</option><option value="demo-operations">Demo Operations</option></Select></div><Tag>Local preview</Tag><p role="status">Synthetic workspace · No live data</p></div></header>
   <main id="main" tabIndex={-1} className="workspace-main"><div className="workspace-preview-notice"><strong>Development preview</strong><p>Synthetic activity and navigation only. No authentication, uploads, payments or server operations.</p></div><WorkspaceContext.Provider value={workspace}>{children}</WorkspaceContext.Provider></main>
  </div>
  <dialog ref={drawer} className="workspace-drawer" aria-labelledby="workspace-drawer-title" onClose={()=>{if(!drawerNavigating.current&&!matchMedia('(min-width:1024px)').matches)drawerTrigger.current?.focus();drawerNavigating.current=false}}><div className="workspace-drawer-top"><h2 id="workspace-drawer-title">Workspace menu</h2><button ref={closeDrawerButton} type="button" className="button button-secondary" onClick={closeDrawer}>Close menu</button></div><WorkspaceNav path={navPath} onNavigate={navigateDrawer}/></dialog>
 </div>
}
