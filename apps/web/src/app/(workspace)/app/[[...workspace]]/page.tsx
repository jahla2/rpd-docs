import {notFound} from 'next/navigation';
import {DocumentStudio} from '@/features/documents/DocumentStudio';
import {studioId} from '@/demo/studio';
import {WorkspacePage} from '@/features/workspace/WorkspacePage';
import {isWorkspacePreviewPath} from '@/features/workspace/navigation';
export default async function Page({params}:{params:Promise<{workspace?:string[]}>}){
 if(process.env.NODE_ENV!=='development')notFound();
 const {workspace}=await params;
 const path='/app'+(workspace?.length?'/'+workspace.join('/'):'');
 const id=studioId(path);if(id)return <DocumentStudio id={id}/>;
 if(!isWorkspacePreviewPath(path))notFound();
 return <WorkspacePage path={path}/>
}
