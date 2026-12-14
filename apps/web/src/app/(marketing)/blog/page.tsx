import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {BlogPage} from '@/features/marketing/resources/BlogPage';
export const metadata:Metadata={title:'Blog | RPD Docs',description:'Original document intelligence editorial previews.',robots:{index:false,follow:false}};
export default function Blog(){return <PublicPage><BlogPage/></PublicPage>}
