import { notFound } from 'next/navigation';
import { PublicPage,PublicHero } from '@/components/layout/PublicPage';
import { CTA,Tag } from '@/components/ui/primitives';
import { isPlaceholderPath,previewRoutes } from '@/features/marketing/navigation';
export function generateStaticParams(){return Object.keys(previewRoutes).filter(isPlaceholderPath).map(path=>({preview:path.slice(1).split('/')}))}
export const dynamicParams=false;
export default async function PreviewPage({params}:{params:Promise<{preview:string[]}>}){
 const {preview}=await params;
 const path='/'+preview.join('/');
 if(!isPlaceholderPath(path))notFound();
 return <PublicPage><PublicHero label="Coming soon" title={previewRoutes[path]} description="This route is wired and its full interface is planned in the UI roadmap. No sign-in, payments, file uploads or submissions are available here."><CTA href="/#playground">Explore sample</CTA><CTA href="/" secondary>Back to home</CTA></PublicHero><section className="section"><div className="container"><div className="callout"><Tag tone="planned">Navigation preview</Tag><h2>Interface in development</h2><p>The shared navigation remains available while this page is being built. This is not a live feature.</p></div></div></section></PublicPage>;
}
