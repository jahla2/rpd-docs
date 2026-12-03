import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {FinancePage} from '@/features/marketing/solutions/FinancePage';

export const metadata:Metadata={
 title:'Finance & Accounts Payable | RPD Docs',
 description:'Explore a synthetic accounts payable workflow with document evidence, financial validation, ERP matching and exception review.',
 robots:{index:false,follow:false}
};
export default function Finance(){return <PublicPage><FinancePage/></PublicPage>}
