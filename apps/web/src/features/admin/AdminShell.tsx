'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useRef,type ReactNode} from 'react';
import {Brand} from '@/components/ui/primitives';
import {Icon} from '@/components/ui/Icon';
import {adminDestinations,adminGroups} from './navigation';
export function AdminShell({children}:{children:ReactNode}){
 const pathname=usePathname();const mobile=useRef<HTMLDetailsElement>(null);
 function links(){return adminGroups.map(group=><div className="admin-nav-group" key={group}><p>{group}</p>{adminDestinations.filter(item=>item.group===group).map(item=><Link key={item.path} href={item.path} aria-current={pathname===item.path?'page':undefined} onClick={()=>{if(mobile.current)mobile.current.open=false}}><Icon name={item.icon}/>{item.label}</Link>)}</div>)}
 return <div className="admin-shell">
  <aside className="admin-sidebar"><Brand/><p className="admin-brand-context">Platform administration</p><nav aria-label="Platform administration navigation">{links()}</nav><div className="admin-sidebar-footer"><Icon name="api-keys"/><p>Development preview<br/>No privileged session</p></div></aside>
  <div className="admin-content">
   <header className="admin-topbar"><div><span className="admin-context">RPD Docs / Platform</span><p>Super Admin Portal</p></div><Link className="button button-secondary compact" href="/app">Customer workspace <Icon name="arrowUpRight" size="small"/></Link></header>
   <details className="admin-mobile-menu" ref={mobile}><summary><Icon name="menu"/> Platform navigation <Icon name="chevronDown"/></summary><nav aria-label="Platform administration navigation">{links()}</nav></details>
   <main id="main" tabIndex={-1} className="admin-main">
    <div className="admin-preview-notice"><Icon name="api-keys"/><p><strong>Development-only admin preview.</strong> Synthetic records only. No real authentication, tenant access, payments or server operations.</p></div>
    {children}
   </main>
  </div>
 </div>;
}
