import type {Metadata} from 'next';
import {PublicPage} from '@/components/layout/PublicPage';
import {ChangelogPage} from '@/features/marketing/resources/ChangelogPage';
export const metadata:Metadata={title:'Changelog | RPD Docs',description:'Source-backed development checkpoints.',robots:{index:false,follow:false}};
export default function Changelog(){return <PublicPage><ChangelogPage/></PublicPage>}
