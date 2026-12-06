import type {Metadata} from 'next';
import {AccountPage} from '@/features/auth/AccountPage';
export const metadata:Metadata={title:'Sign in | RPD Docs',description:'Account services are not connected yet.',robots:{index:false,follow:false}};
export default function Page(){return <AccountPage mode="login"/>}
