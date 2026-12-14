import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {ReconciliationPage} from '@/features/marketing/products/ReconciliationPage';
export const metadata:Metadata={title:'ERP Reconciliation | RPD Docs',description:'Explore synthetic ERP import, exact-key matching, financial exceptions, approval and CSV preview.',robots:{index:false,follow:false}};
export default function Reconciliation(){return <PublicPage><ReconciliationPage/></PublicPage>}
