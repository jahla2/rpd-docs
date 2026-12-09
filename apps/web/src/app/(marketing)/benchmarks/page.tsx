import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {BenchmarksPage} from '@/features/marketing/resources/BenchmarksPage';
export const metadata:Metadata={title:'Benchmarks | RPD Docs',description:'Synthetic quality regression evidence, representative evaluation methodology and proposed release targets.',robots:{index:false,follow:false}};
export default function Benchmarks(){return <PublicPage><BenchmarksPage/></PublicPage>}
