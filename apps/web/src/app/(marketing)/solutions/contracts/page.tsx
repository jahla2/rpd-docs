import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {ContractsPage} from '@/features/marketing/solutions/ContractsPage';
export const metadata:Metadata={title:'Contracts | RPD Docs',description:'Explore fictional agreement fields, clause evidence and missing-term review.',robots:{index:false,follow:false}};
export default function Contracts(){return <PublicPage><ContractsPage/></PublicPage>}
