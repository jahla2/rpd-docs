import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {TrustPage} from '@/features/marketing/resources/TrustPage';
export const metadata:Metadata={title:'Trust center | RPD Docs',description:'Source-backed security controls, deployment responsibilities and outstanding assurance requirements.',robots:{index:false,follow:false}};
export default function Security(){return <PublicPage><TrustPage/></PublicPage>}
