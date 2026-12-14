import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {LogisticsPage} from '@/features/marketing/solutions/LogisticsPage';
export const metadata:Metadata={title:'Logistics | RPD Docs',description:'Explore fictional packing list and delivery receipt comparisons, quantity exceptions and source evidence.',robots:{index:false,follow:false}};
export default function Logistics(){return <PublicPage><LogisticsPage/></PublicPage>}
