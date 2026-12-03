import {PublicHero} from '@/components/layout/PublicPage';
import {CTA,Card,Section,Tag} from '@/components/ui/primitives';
import {SplittingDemo} from './SplittingDemo';
export function SplittingPage(){return <>
 <PublicHero label="Product · Document organization" title="Document Split & Merge" description="Organize mixed document packets into meaningful groups, or combine source documents while preserving their page lineage. Explore the local synthetic preview."><CTA href="#splitting-demo">Try split &amp; merge preview</CTA><CTA href="/product/classification" secondary>Explore classification</CTA></PublicHero>
 <Section id="SP01" anchor="splitting-demo" kicker="Interactive product preview" title="Organize pages without losing their origin." description="Split a four-page fictional packet at chosen boundaries, or reorder two source documents before merging. Inspect the resulting page lineage."><SplittingDemo/></Section>
 <Section id="SP02" anchor="splitting-capabilities" kicker="Organization controls" title="Keep source and output connected." alt><div className="grid three">{[
 ['Manual split boundaries','Choose where each output document begins and ends.','UI preview'],
 ['Document merge order','Combine source documents in a selected sequence.','UI preview'],
 ['Page lineage','Trace each output page to its original file and page number.','UI preview'],
 ['Page coverage validation','Check for missing, duplicate, unexpected and empty groups in the example.','UI preview'],
 ['Automatic document boundaries','Use classification signals to propose document boundaries.','Planned'],
 ['File generation and persistence','Produce real output PDFs and maintain immutable source references.','Planned']
 ].map(([title,description,status])=><Card key={title} title={title} tag={<Tag tone={status==='Planned'?'planned':'neutral'}>{status}</Tag>}><p>{description}</p></Card>)}</div></Section>
 <Section id="SP03" anchor="splitting-process" kicker="Intended processing flow" title="From mixed packet to organized records."><ol className="steps">{[['Inspect','Identify source pages and candidate document boundaries.'],['Organize','Confirm split boundaries or reorder source documents.'],['Validate','Check page coverage and source-to-output lineage.'],['Deliver','Prepare verified groups for extraction or review.']].map(([title,description],i)=><li key={title}><span className="step-number">{i+1}</span><h3>{title}</h3><p>{description}</p></li>)}</ol><div className="callout"><strong>Preserve the original.</strong><p>Real file operations, automatic boundary detection and immutable lineage persistence require backend implementation and verification. This preview does not manipulate PDF bytes.</p></div></Section>
 <Section id="SP04" anchor="splitting-faq" kicker="Split & merge FAQ" title="What is available in this preview?" alt><div className="faq-list">{[
 ['Can I split or merge my own PDFs?','No. The preview only reorganizes four fictional page records in memory.'],
 ['What happens to source pages?','Every preview output retains a source document, original source page and original packet page.'],
 ['Can I change page order?','Merge mode lets you reorder whole source documents. Internal page order stays intact. Split mode preserves packet order.'],
 ['Does this generate an output file?','No. It displays groups and lineage only. PDF generation and persistent job processing are deferred to backend integration.']
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></Section>
 <section className="section"><div className="container"><div className="final-card"><span className="eyebrow">Explore more</span><h2>Organize first. Review with confidence.</h2><p>Explore source-linked extraction and the planned visual review experience.</p><div className="actions"><CTA href="/product/extraction">Explore extraction</CTA><CTA href="/product/review" secondary>Explore visual review roadmap</CTA></div></div></div></section>
 </>}
