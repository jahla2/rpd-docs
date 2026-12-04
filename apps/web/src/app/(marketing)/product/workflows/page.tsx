import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {WorkflowsPage} from '@/features/marketing/products/WorkflowsPage';
export const metadata:Metadata={title:'Document Workflows | RPD Docs',description:'Explore synthetic workflow configuration, version snapshots, conditional routing and guarded review.',robots:{index:false,follow:false}};
export default function Workflows(){return <PublicPage><WorkflowsPage/></PublicPage>}
