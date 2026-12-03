import { notFound } from 'next/navigation';
import { Brand,CTA,PreviewNotice,Tag } from '@/components/ui/primitives';
import { isPreviewPath,previewRoutes } from '@/features/marketing/navigation';
export function generateStaticParams(){return Object.keys(previewRoutes).filter(path=>!['/pricing','/about','/contact'].includes(path)).map(path=>({preview:path.slice(1).split('/')}))}
export const dynamicParams=false;
export default async function PreviewPage({params}:{params:Promise<{preview:string[]}>}){const {preview}=await params;const path='/'+preview.join('/');if(!isPreviewPath(path))notFound();return <><PreviewNotice/><main id="main" tabIndex={-1} className="container placeholder"><Brand/><Tag tone="planned">Coming in U2</Tag><h1>{previewRoutes[path]}</h1><p>This page is a navigation preview. Its full interface is scheduled after the landing page is reviewed. No sign-in, payments, file uploads or submissions are available.</p><CTA href="/">Back to home</CTA></main></>}
