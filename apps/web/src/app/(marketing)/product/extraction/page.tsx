import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {ExtractionPage} from '@/features/marketing/products/ExtractionPage';
export const metadata:Metadata={title:'Document Extraction | RPD Docs',description:'Explore synthetic invoice fields, tables, JSON, schema and evidence in the RPD Docs extraction preview.',robots:{index:false,follow:false}};
export default function Extraction(){return <PublicPage><ExtractionPage/></PublicPage>}
