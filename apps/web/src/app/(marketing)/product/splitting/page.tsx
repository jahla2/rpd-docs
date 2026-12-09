import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {SplittingPage} from '@/features/marketing/products/SplittingPage';
export const metadata:Metadata={title:'Document Split & Merge | RPD Docs',description:'Explore synthetic document grouping, split boundaries, merge order and source-page lineage.',robots:{index:false,follow:false}};
export default function Splitting(){return <PublicPage><SplittingPage/></PublicPage>}
