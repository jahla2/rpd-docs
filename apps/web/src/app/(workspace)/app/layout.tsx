import {notFound} from 'next/navigation';
import type {ReactNode} from 'react';
import {WorkspaceShell} from '@/features/workspace/WorkspaceShell';
import '@/styles/workspace.css';
export const metadata={title:'Development workspace | RPD Docs',robots:{index:false,follow:false}};
// Local UI preview only. This is not an authentication or authorization mechanism.
export default function WorkspaceLayout({children}:{children:ReactNode}){
 if(process.env.NODE_ENV!=='development')notFound();
 return <WorkspaceShell>{children}</WorkspaceShell>
}
