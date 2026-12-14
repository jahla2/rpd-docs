import {notFound} from 'next/navigation';
import {AdminPage} from '@/features/admin/AdminPage';
import {isAdminPath} from '@/features/admin/navigation';
export default async function Page({params}:{params:Promise<{admin?:string[]}>}){
 if(process.env.NODE_ENV!=='development')notFound();
 const {admin}=await params;
 const path='/admin'+(admin?.length?'/'+admin.join('/'):'');
 if(!isAdminPath(path))notFound();
 return <AdminPage path={path}/>;
}
