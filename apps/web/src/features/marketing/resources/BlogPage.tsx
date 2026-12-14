'use client';
import {useState} from 'react';
import {PublicHero} from '@/components/layout/PublicPage';
import {CTA,Card,Section,Tag} from '@/components/ui/primitives';
import {FormField} from '@/components/ui/FormField';
import {Select,Button} from '@/components/ui/controls';
import {StatePanel} from '@/components/ui/states';
import {articles} from './articles';
export function BlogPage(){
 const [category,setCategory]=useState('All topics');
 const topics=['All topics',...new Set(articles.map(a=>a.category)),'Release announcements'];
 const visible=articles.filter(a=>category==='All topics'||a.category===category);
 return <><PublicHero label="Resources · Editorial preview" title="Blog" description="Practical guides to document evidence, evaluation and integration. These original articles are available in the development preview; public editorial approval is pending."/>
 <Section id="BL01" anchor="blog-articles" kicker="Resource library" title="Explore practical guides."><div className="resource-filter"><FormField id="blog-topic" label="Filter by topic"><Select value={category} onChange={e=>setCategory(e.target.value)}>{topics.map(t=><option key={t}>{t}</option>)}</Select></FormField><p role="status">{visible.length} {visible.length===1?'article':'articles'}</p></div>
 {visible.length?<div className="grid three">{visible.map(a=><Card key={a.slug} title={a.title} tag={<Tag>{a.category}</Tag>}><p>{a.summary}</p><CTA href={'/blog/'+a.slug}>Read: {a.title}</CTA></Card>)}</div>:<StatePanel kind="empty" title="No articles in this topic" description="Choose another topic to explore the available guides." action={<Button variant="secondary" onClick={()=>setCategory('All topics')}>Show all topics</Button>}/>}
 </Section><Section id="BL02" anchor="blog-more" kicker="Related resources" title="Explore the product evidence." alt><div className="actions"><CTA href="/benchmarks">Benchmark methodology</CTA><CTA href="/changelog" secondary>Development history</CTA></div></Section></>
}
