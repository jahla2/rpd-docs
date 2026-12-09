import {cookies,headers} from 'next/headers';
import {localEnabled,cookieName} from '@/security/local-config';
import {sessions} from '@/security/local-session';
import {notFound,redirect} from 'next/navigation';
import type {ReactNode} from 'react';
import {WorkspaceShell} from '@/features/workspace/WorkspaceShell';
import '@/styles/workspace.css';
export const metadata={title:'Development workspace | RPD Docs',robots:{index:false,follow:false}};
// Local UI preview only. This is not an authentication or authorization mechanism.
export default async function WorkspaceLayout({children}:{children:ReactNode}){
 if(process.env.NODE_ENV!=='development')notFound();
 if(localEnabled()){
   if((await headers()).get('host')!=='127.0.0.1:3000')notFound();
   if(!sessions.view('customer',(await cookies()).get(cookieName('customer','session'))?.value??''))redirect('/identity-preview/customer');
 }
 return <WorkspaceShell>{children}</WorkspaceShell>
}
