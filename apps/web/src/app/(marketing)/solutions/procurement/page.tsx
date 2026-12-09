import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {ProcurementPage} from '@/features/marketing/solutions/ProcurementPage';
export const metadata:Metadata={title:'Procurement | RPD Docs',description:'Explore fictional purchase order and invoice comparison with evidence and exception review.',robots:{index:false,follow:false}};
export default function Procurement(){return <PublicPage><ProcurementPage/></PublicPage>}
