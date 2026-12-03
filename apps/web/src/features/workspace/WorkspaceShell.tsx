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

const navigationIcons:Record<string,string>={
 '/app':'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 '/app/documents':'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6',
 '/app/extractions':'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10',
 '/app/schemas':'M5 3h14v6H5zM12 9v5M5 14h14M5 14v3M19 14v3M3 17h4v4H3zM17 17h4v4h-4z',
 '/app/classes':'M4 4h6l10 10-6 6L4 10zM7 7h.01',
 '/app/split-merge':'M4 5h5l6 14h5M4 19h5l6-14h5M17 2l3 3-3 3M17 16l3 3-3 3',
 '/app/workflows':'M3 3h6v6H3zM15 15h6v6h-6zM6 9v9h9M15 3h6v6h-6zM9 6h6',
 '/app/reviews':'M5 5h14v16H5zM9 3h6v4H9zM8 13l3 3 5-6',
 '/app/datasets':'M4 6a8 3 0 0 0 16 0 8 3 0 0 0-16 0zM4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
 '/app/reconciliation':'M4 7h16M4 17h16M7 4l-3 3 3 3M17 14l3 3-3 3',
 '/app/exports':'M6 3h9l4 4v14H6zM12 9v8M9 14l3 3 3-3',
 '/app/api-keys':'M14 3a5 5 0 1 0 0 10l-9 9-3-3 3-3h3v-3l3-3M17 6h.01',
 '/app/webhooks':'M12 3a3 3 0 1 0 0 6M12 9l-6 8M12 9l6 8M6 17a3 3 0 1 0 0 6M18 17a3 3 0 1 0 0 6M9 20h6',
 '/app/jobs':'M3 12h4l3-7 4 14 3-7h4',
 '/docs':'M3 5h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 7v15',
 '/app/billing':'M4 5h16v14H4zM4 10h16M7 15h4',
 '/app/members':'M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM2 21v-3a7 7 0 0 1 14 0v3M16 4a4 4 0 0 1 0 7M18 14a5 5 0 0 1 4 5v2',
 '/app/settings':'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.4 16.4l2 2M18.4 5.6l-2 2M7.6 16.4l-2 2M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'
};
function WorkspaceNav({path,onNavigate}:{path:string;onNavigate?:()=>void}){
 return <nav className="workspace-nav" aria-label="Workspace navigation">{workspaceGroups.map(group=><div key={group.label} className="workspace-nav-group"><p className="workspace-group-label">{group.label}</p>{group.items.map(item=><Link key={item.path} href={item.path} aria-label={item.label} aria-current={path===item.path?'page':undefined} title={item.label} onClick={onNavigate}><span className="workspace-nav-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" focusable="false"><path d={navigationIcons[item.path]??'M5 5h14v14H5zM8 12h8'} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></span><span className="workspace-nav-label">{item.label}</span></Link>)}</div>)}</nav>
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
    <button ref={drawerTrigger} type="button" className="button button-secondary workspace-mobile-toggle" aria-haspopup="dialog" onClick={()=>{drawerNavigating.current=false;drawer.current?.showModal();closeDrawerButton.current?.focus()}}><svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>Menu</button>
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
  <dialog ref={drawer} className="workspace-drawer" aria-labelledby="workspace-drawer-title" onClose={()=>{const focused=document.activeElement;if(!drawerNavigating.current&&!matchMedia('(min-width:1024px)').matches&&(!focused||focused===document.body||drawer.current?.contains(focused)))drawerTrigger.current?.focus();drawerNavigating.current=false}}><div className="workspace-drawer-top"><h2 id="workspace-drawer-title">Workspace menu</h2><button ref={closeDrawerButton} type="button" className="button button-secondary" onClick={closeDrawer}>Close menu</button></div><WorkspaceNav path={navPath} onNavigate={navigateDrawer}/></dialog>
 </div>
}
