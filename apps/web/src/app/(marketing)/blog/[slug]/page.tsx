import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {PublicPage} from '@/components/layout/PublicPage';
import {ArticlePage} from '@/features/marketing/resources/ArticlePage';
import {articles,findArticle} from '@/features/marketing/resources/articles';
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return articles.map(a=>({slug:a.slug}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{const a=findArticle((await params).slug);return {title:(a?.title??'Article not found')+' | RPD Docs',description:a?.summary,robots:{index:false,follow:false}}}
export default async function Page({params}:Props){const article=findArticle((await params).slug);if(!article)notFound();return <PublicPage><ArticlePage article={article}/></PublicPage>}
