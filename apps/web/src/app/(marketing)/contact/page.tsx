import type { Metadata } from 'next';
import { PublicPage } from '@/components/layout/PublicPage';
import { ContactPage } from '@/features/marketing/company/ContactPage';
export const metadata:Metadata={title:'Contact preview | RPD Docs',description:'Explore the local synthetic inquiry experience. No messages are sent.',robots:{index:false,follow:false}};
export default function Contact(){return <PublicPage><ContactPage/></PublicPage>}
