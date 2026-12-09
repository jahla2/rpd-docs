import Link from 'next/link';
import {cookies,headers} from 'next/headers';
import {notFound} from 'next/navigation';
import {cookieName,isRealm,localEnabled} from '@/security/local-config';
import {sessions} from '@/security/local-session';
export const dynamic='force-dynamic';
export const metadata={title:'Local identity test | RPD Docs',robots:{index:false,follow:false}};
export default async function Page({params,searchParams}:{params:Promise<{realm:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>}){
  const {realm}=await params;
  if(!localEnabled()||!isRealm(realm)||(await headers()).get('host')!=='127.0.0.1:3000')notFound();
  const s=sessions.view(realm,(await cookies()).get(cookieName(realm,'session'))?.value??'');
  const query=await searchParams;
  return <main id="main" tabIndex={-1} style={{maxWidth:640,margin:'64px auto',padding:24}}>
    <h1>{realm==='customer'?'Customer':'Workforce'} identity test</h1>
    <p>Local synthetic identity only. No customer data, application permissions or platform access are granted.</p>
    {query.logout==='local'&&<p role="status">Local session ended. Identity provider logout could not be confirmed.</p>}
    {query.expired==='1'&&<p role="status">Session expired. Sign in again.</p>}
    {s?<><p role="status">Signed in to local identity preview.</p>
      {realm==='customer'&&process.env.RPD_CONNECTED_PREVIEW==='synthetic'&&<p><Link href="/connected-preview">Open connected document preview</Link></p>}
      <form method="post" action={'/auth/refresh/'+realm}><input type="hidden" name="csrf" value={s.csrf}/><button type="submit">Refresh session</button></form>
      <form method="post" action={'/auth/logout/'+realm}><input type="hidden" name="csrf" value={s.csrf}/><button type="submit">Sign out</button></form>
    </>:<form method="post" action={'/auth/start/'+realm}><button type="submit">Sign in with Keycloak</button></form>}
    <p><Link href="/login">Back to sign in</Link></p>
  </main>;
}
