import Link from 'next/link';
import {Tag} from '@/components/ui/primitives';
import {StatePanel} from '@/components/ui/states';
import {DocumentsPage} from '@/features/documents/DocumentsPage';
import {ExtractionRunsPage} from '@/features/extraction/ExtractionRunsPage';
import {SchemaStudio} from '@/features/schemas/SchemaStudio';
import {ClassificationPage} from '@/features/classification/ClassificationPage';
import {SplitMergePage} from '@/features/documents/SplitMergePage';
import {WorkflowsPage} from '@/features/workflows/WorkflowsPage';
import {ReviewInbox} from '@/features/reviews/ReviewInbox';
import {DashboardOverview} from './DashboardOverview';
import {findWorkspaceDestination} from './navigation';
export function WorkspacePage({path}:{path:string}){
 const current=findWorkspaceDestination(path);
 if(!current)return null;
 const overview=path==='/app';const documents=path==='/app/documents';const runs=path==='/app/extractions';const schema=path==='/app/schemas';const classes=path==='/app/classes';const split=path==='/app/split-merge';const workflows=path==='/app/workflows';const reviews=path==='/app/reviews';
 return <><div className="workspace-page-heading"><Tag>{overview?'U3.02 · Dashboard preview':documents?'U4.01 · Documents preview':runs?'U4.03 · Extraction Runs preview':schema?'U4.04 · Schema Studio preview':classes||split?'U4.05 · Organization preview':workflows||reviews?'U4.06 · Automation preview':'U4 · Planned module'}</Tag><h1 id="workspace-title" tabIndex={-1}>{current.label}</h1><p>{current.description}</p></div>
 {overview?<DashboardOverview/>:documents?<DocumentsPage/>:runs?<ExtractionRunsPage/>:schema?<SchemaStudio/>:classes?<ClassificationPage/>:split?<SplitMergePage/>:workflows?<WorkflowsPage/>:reviews?<ReviewInbox/>:<StatePanel kind="empty" title="Module UI planned" description="This destination is connected to the workspace shell. Its actual interface and business operations are not yet implemented." action={<Link className="button button-secondary" href="/app">Return to Overview</Link>}/>}
 </>
}
