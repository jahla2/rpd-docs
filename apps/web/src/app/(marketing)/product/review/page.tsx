import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {ReviewPage} from '@/features/marketing/products/ReviewPage';
export const metadata:Metadata={title:'Visual Review | RPD Docs',description:'Explore synthetic source-linked corrections, financial validation, approval gates and local audit history.',robots:{index:false,follow:false}};
export default function Review(){return <PublicPage><ReviewPage/></PublicPage>}
