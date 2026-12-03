import Link from 'next/link';
import {Card,Tag} from '@/components/ui/primitives';
import {StatePanel} from '@/components/ui/states';
import {findWorkspaceDestination} from './navigation';
export function WorkspacePage({path}:{path:string}){
 const current=findWorkspaceDestination(path);
 if(!current)return null;
 const overview=path==='/app';
 return <><div className="workspace-page-heading"><Tag>{overview?'U3.01 · Shell preview':'U4 · Planned module'}</Tag><h1 id="workspace-title" tabIndex={-1}>{current.label}</h1><p>{current.description}</p></div>
 {overview?<div className="workspace-overview-grid"><Card title="Workspace shell ready"><p>The reusable navigation, workspace selector, search and topbar are available for local review. Dashboard metrics and recent activity belong to U3.02.</p><div className="actions"><Link className="button button-primary" href="/app/documents">Explore Documents preview</Link><Link className="button button-secondary" href="/docs">API documentation</Link></div></Card><Card title="What comes next"><p>Overview KPIs, document volume charts, recent documents and processing jobs will use explicitly labeled synthetic fixtures. No live metrics are available.</p><Tag tone="planned">Dashboard content pending</Tag></Card></div>:<StatePanel kind="empty" title="Module UI planned" description="This destination is connected to the workspace shell. Its actual interface and business operations are not yet implemented." action={<Link className="button button-secondary" href="/app">Return to Overview</Link>}/>}
 </>
}
