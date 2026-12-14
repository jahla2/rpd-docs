import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {ServiceStatusPage} from '@/features/marketing/resources/ServiceStatusPage';
export const metadata:Metadata={title:'Service status | RPD Docs',description:'Unavailable live monitoring and incident history.',robots:{index:false,follow:false}};
export default function Status(){return <PublicPage><ServiceStatusPage/></PublicPage>}
