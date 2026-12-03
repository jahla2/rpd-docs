import Link from 'next/link';
import {Tag} from '@/components/ui/primitives';
import {StatePanel} from '@/components/ui/states';
import {DocumentsPage} from '@/features/documents/DocumentsPage';
import {ExtractionRunsPage} from '@/features/extraction/ExtractionRunsPage';
import {SchemaStudio} from '@/features/schemas/SchemaStudio';
import {ClassificationPage} from '@/features/classification/ClassificationPage';
import {SplitMergePage} from '@/features/documents/SplitMergePage';
import {WorkflowsPage} from '@/features/workflows/WorkflowsPage';
import {FinancePages} from '@/features/finance/FinancePages';
import {ReviewInbox} from '@/features/reviews/ReviewInbox';
import {DeveloperTools} from '@/features/developers/DeveloperTools';
import {WorkspaceManagement} from '@/features/settings/WorkspaceManagement';
import {DashboardOverview} from './DashboardOverview';
import {findWorkspaceDestination} from './navigation';
export function WorkspacePage({path}:{path:string}){
 const current=findWorkspaceDestination(path);
 if(!current)return null;
 const overview=path==='/app';const documents=path==='/app/documents';const runs=path==='/app/extractions';const schema=path==='/app/schemas';const classes=path==='/app/classes';const split=path==='/app/split-merge';const workflows=path==='/app/workflows';const reviews=path==='/app/reviews';const management=path==='/app/billing'?'billing':path==='/app/members'?'members':path==='/app/settings'?'settings':null;const developer=path==='/app/api-keys'?'keys':path==='/app/webhooks'?'webhooks':path==='/app/jobs'?'jobs':null;const finance=path==='/app/datasets'?'datasets':path==='/app/reconciliation'?'reconciliation':path==='/app/exports'?'exports':null;
 return <><div className="workspace-page-heading"><Tag>{overview?'U3.02 · Dashboard preview':documents?'U4.01 · Documents preview':runs?'U4.03 · Extraction Runs preview':schema?'U4.04 · Schema Studio preview':classes||split?'U4.05 · Organization preview':workflows||reviews?'U4.06 · Automation preview':finance?'U4.07 · Finance preview':developer?'U4.08 · Developer preview':management?'U4.09 · Workspace management preview':'U4 · Planned module'}</Tag><h1 id="workspace-title" tabIndex={-1}>{current.label}</h1><p>{current.description}</p></div>
 {overview?<DashboardOverview/>:documents?<DocumentsPage/>:runs?<ExtractionRunsPage/>:schema?<SchemaStudio/>:classes?<ClassificationPage/>:split?<SplitMergePage/>:workflows?<WorkflowsPage/>:reviews?<ReviewInbox/>:finance?<FinancePages module={finance}/>:developer?<DeveloperTools module={developer}/>:management?<WorkspaceManagement module={management}/>:<StatePanel kind="empty" title="Module UI planned" description="This destination is connected to the workspace shell. Its actual interface and business operations are not yet implemented." action={<Link className="button button-secondary" href="/app">Return to Overview</Link>}/>}
 </>
}
