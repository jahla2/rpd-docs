import type {Metadata} from 'next';
import Link from 'next/link';
import {headers} from 'next/headers';
import {localEnabled} from '@/security/local-config';
import {AccountPage} from '@/features/auth/AccountPage';
// Evaluate the opt-in local BFF flag at request time, never at build time.
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Sign in | RPD Docs',description:'Account services are not connected yet.',robots:{index:false,follow:false}};
export default async function Page(){if(localEnabled()&&(await headers()).get('host')==='127.0.0.1:3000')return <main id="main" tabIndex={-1} style={{maxWidth:640,margin:'64px auto',padding:24}}><h1>Local identity sign in</h1><p>Synthetic identities only. Application access is not enabled.</p><p><Link href="/identity-preview/customer">Customer sign in</Link></p><p><Link href="/identity-preview/platform">Workforce sign in</Link></p><Link href="/">Back to home</Link></main>;return <AccountPage mode="login"/>}
