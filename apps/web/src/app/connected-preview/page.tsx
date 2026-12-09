import Link from 'next/link';
import {cookies,headers} from 'next/headers';
import {notFound,redirect} from 'next/navigation';
import {localEnabled,cookieName,customerPreviewOrigin} from '@/security/local-config';
import {sessions} from '@/security/local-session';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export const metadata={title:'Connected document preview | RPD Docs',robots:{index:false,follow:false}};
type Item={id:string;filename:string;status:string;document_type:string;job_id:string|null;job_status:string|null};
const tenantA='a1000000-0000-4000-8000-000000000001';
const tenantB='a1000000-0000-4000-8000-000000000002';
function isItem(v:unknown):v is Item{
 if(!v||typeof v!=='object')return false;const x=v as Record<string,unknown>;
 return ['id','filename','status','document_type'].every(k=>typeof x[k]==='string')&&
  ['job_id','job_status'].every(k=>x[k]===null||typeof x[k]==='string');
}
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const h=await headers(),forwarded=h.get('x-forwarded-host');
 if(!localEnabled()||process.env.RPD_CONNECTED_PREVIEW!=='synthetic'||h.get('host')!=='127.0.0.1:3000'||(forwarded&&forwarded!=='127.0.0.1:3000'))notFound();
 const session=(await cookies()).get(cookieName('customer','session'))?.value??'';
 if(!sessions.view('customer',session))redirect('/identity-preview/customer');
 const query=await searchParams;const tenant=query.tenant??tenantA;
 let items:Item[]=[];let status='Backend unavailable.';
 try{
  const token=sessions.accessToken('customer',session);
  if(!token)status='Access token expired. Refresh your session.';
  else if(typeof tenant!=='string'||!([tenantA,tenantB].includes(tenant)))status='Select a synthetic tenant.';
  else {
   const response=await fetch(customerPreviewOrigin()+'/api/v1/customer-preview?tenant='+tenant,{headers:{Authorization:'Bearer '+token},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5000)});
   if(response.status===403)status='Access denied: no active membership or document permission.';
   else if(response.status===401)status='Identity rejected. Refresh your session.';
   else if(response.ok){
    const result:unknown=await response.json();
    if(result&&typeof result==='object'&&'items' in result&&Array.isArray(result.items)&&result.items.length<=50&&result.items.every(isItem)){items=result.items;status='Connected to Go API and PostgreSQL.';}
   }
  }
 }catch{/* generic fail closed; no token or backend details in browser */}
 return <main id="main" tabIndex={-1} style={{maxWidth:880,margin:'48px auto',padding:24}}>
  <h1>Connected document preview</h1><p>Synthetic, read-only backend records. Upload and customer registration are not enabled.</p>
  <form method="get" action="/connected-preview"><label htmlFor="preview-tenant">Test tenant </label><select id="preview-tenant" name="tenant" defaultValue={typeof tenant==='string'&&tenant===tenantB?tenantB:tenantA}><option value={tenantA}>Synthetic company A</option><option value={tenantB}>Synthetic company B</option></select><button type="submit">Load documents</button></form>
  <p role="status">{status}</p>
  {items.length>0?<ul>{items.map(item=><li key={item.id}><strong>{item.filename}</strong><p>{item.document_type} · Document: {item.status} · Job: {item.job_status??'None'}</p></li>)}</ul>:<p>No documents displayed.</p>}
  <Link href="/identity-preview/customer">Return to identity session</Link>
 </main>;
}
