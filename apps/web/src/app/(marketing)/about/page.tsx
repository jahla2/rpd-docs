import type { Metadata } from 'next';
import { PublicPage } from '@/components/layout/PublicPage';
import { AboutPage } from '@/features/marketing/company/AboutPage';
export const metadata:Metadata={title:'About | RPD Docs',description:'The mission, principles and product direction of RPD Docs.',robots:{index:false,follow:false}};
export default function About(){return <PublicPage><AboutPage/></PublicPage>}
