import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {DeveloperPage} from '@/features/marketing/developers/DeveloperPage';
export const metadata:Metadata={title:'Developer documentation | RPD Docs',description:'Source-audited API routes, authentication, job events and local examples.',robots:{index:false,follow:false}};
export default function Docs(){return <PublicPage><DeveloperPage/></PublicPage>}
