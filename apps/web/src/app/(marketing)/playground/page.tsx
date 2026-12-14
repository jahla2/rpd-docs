import type {Metadata} from 'next';
import {PublicPage,PublicHero} from '@/components/layout/PublicPage';
import {CTA} from '@/components/ui/primitives';
import {ExtractionPlayground} from '@/features/marketing/sections/ExtractionPlayground';
export const metadata:Metadata={title:'Extraction sample | RPD Docs',description:'Explore fictional document fields, source evidence and structured JSON without uploading files.',robots:{index:false,follow:false}};
export default function Playground(){return <PublicPage><PublicHero label="Document intelligence" title="Extraction sample" description="Explore a local, fictional document-to-data example. No real files are uploaded or processed."><CTA href="/product/extraction" secondary>Explore extraction capabilities</CTA></PublicHero><ExtractionPlayground/></PublicPage>}
