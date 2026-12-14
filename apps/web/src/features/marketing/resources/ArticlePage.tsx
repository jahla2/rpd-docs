import {PublicHero} from '@/components/layout/PublicPage';
import {CTA,Section,Tag} from '@/components/ui/primitives';
import type {Article} from './articles';
export function ArticlePage({article}:{article:Article}){return <>
 <PublicHero label={article.category+' · Editorial preview'} title={article.title} description={article.summary}><CTA href="/blog" secondary>Back to blog</CTA></PublicHero>
 <Section id="BA01" anchor="article-body" kicker="Practical guide" title="A closer look"><div className="article-reading"><Tag>Original preview article</Tag>{article.sections.map(([title,body])=><section key={title}><h3>{title}</h3><p>{body}</p></section>)}<CTA href={article.related}>{article.relatedLabel}</CTA></div></Section>
 </>}
