import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {LegalPage} from '@/features/marketing/legal/LegalPage';
export const metadata:Metadata={title:'Terms and conditions draft | RPD Docs',description:'Unapproved legal review outline for the development preview.',robots:{index:false,follow:false}};
export default function Page(){return <PublicPage><LegalPage kind="terms"/></PublicPage>}
