import Link from 'next/link';
import {Tag} from '@/components/ui/primitives';
import {StatePanel} from '@/components/ui/states';
import {DocumentsPage} from '@/features/documents/DocumentsPage';
import {DashboardOverview} from './DashboardOverview';
import {findWorkspaceDestination} from './navigation';
export function WorkspacePage({path}:{path:string}){
 const current=findWorkspaceDestination(path);
 if(!current)return null;
 const overview=path==='/app';const documents=path==='/app/documents';
 return <><div className="workspace-page-heading"><Tag>{overview?'U3.02 · Dashboard preview':documents?'U4.01 · Documents preview':'U4 · Planned module'}</Tag><h1 id="workspace-title" tabIndex={-1}>{current.label}</h1><p>{current.description}</p></div>
 {overview?<DashboardOverview/>:documents?<DocumentsPage/>:<StatePanel kind="empty" title="Module UI planned" description="This destination is connected to the workspace shell. Its actual interface and business operations are not yet implemented." action={<Link className="button button-secondary" href="/app">Return to Overview</Link>}/>}
 </>
}
