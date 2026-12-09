import { notFound } from 'next/navigation';
import {PlaceholderPreview} from '@/features/marketing/PlaceholderPreview';
import { isMarketingPlaceholderPath,previewRoutes } from '@/features/marketing/navigation';
export function generateStaticParams(){return Object.keys(previewRoutes).filter(isMarketingPlaceholderPath).map(path=>({preview:path.slice(1).split('/')}))}
export const dynamicParams=false;
export default async function PreviewPage({params}:{params:Promise<{preview:string[]}>}){
 const {preview}=await params;
 const path='/'+preview.join('/');
 if(!isMarketingPlaceholderPath(path))notFound();
 return <PlaceholderPreview title={previewRoutes[path]}/>;
}
