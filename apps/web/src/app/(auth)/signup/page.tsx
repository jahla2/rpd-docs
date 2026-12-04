import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {AuthPreview} from '@/features/auth/AuthPreview';
export const metadata:Metadata={title:'Get started | RPD Docs',description:'Fixed synthetic account interface; no real credentials or authentication.',robots:{index:false,follow:false}};
export default function Page(){return <PublicPage><AuthPreview mode="signup"/></PublicPage>}
