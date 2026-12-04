import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {ClassificationPage} from '@/features/marketing/products/ClassificationPage';
export const metadata:Metadata={title:'Document Classification | RPD Docs',description:'Explore known, custom and unknown document classes with synthetic source indicators and review routing.',robots:{index:false,follow:false}};
export default function Classification(){return <PublicPage><ClassificationPage/></PublicPage>}
