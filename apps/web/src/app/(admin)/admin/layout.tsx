import {cookies,headers} from 'next/headers';
import {localEnabled,cookieName} from '@/security/local-config';
import {sessions} from '@/security/local-session';
import {notFound,redirect} from 'next/navigation';
import type {ReactNode} from 'react';
import {AdminShell} from '@/features/admin/AdminShell';
import '@/styles/admin.css';
export const metadata={title:'Development platform administration | RPD Docs',robots:{index:false,follow:false}};
// Development gate only; NOT a production authorization mechanism.
export default async function AdminLayout({children}:{children:ReactNode}){
 if(process.env.NODE_ENV!=='development')notFound();
 if(localEnabled()){
   if((await headers()).get('host')!=='127.0.0.1:3000')notFound();
   if(!sessions.view('platform',(await cookies()).get(cookieName('platform','session'))?.value??''))redirect('/identity-preview/platform');
 }
 return <AdminShell>{children}</AdminShell>;
}
