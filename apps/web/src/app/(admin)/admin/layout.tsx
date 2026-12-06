import {notFound} from 'next/navigation';
import type {ReactNode} from 'react';
import {AdminShell} from '@/features/admin/AdminShell';
import '@/styles/admin.css';
export const metadata={title:'Development platform administration | RPD Docs',robots:{index:false,follow:false}};
// Development gate only; NOT a production authorization mechanism.
export default function AdminLayout({children}:{children:ReactNode}){
 if(process.env.NODE_ENV!=='development')notFound();
 return <AdminShell>{children}</AdminShell>;
}
