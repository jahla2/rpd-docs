import {PublicHero} from '@/components/layout/PublicPage';
import {CTA,Card,Section,Tag} from '@/components/ui/primitives';
import {ContractsDemo} from './ContractsDemo';
export function ContractsPage(){return <>
 <PublicHero label="Solutions · Contracts" title="Contracts" description="Explore evidence-linked agreement fields, dates, payment terms and missing-clause exceptions in a fictional contract review."><CTA href="#contracts-demo">Try contract review</CTA><CTA href="/product/review" secondary>Explore visual review</CTA></PublicHero>
 <Section id="CT01" anchor="contracts-use-cases" kicker="Contract use cases" title="Make agreement details easier to review."><div className="grid three">
 <Card title="Agreement field capture" tag={<Tag>Illustrative use case</Tag>}><p>Identify agreement references, counterparties and effective dates.</p><CTA href="/product/extraction" secondary>Explore extraction</CTA></Card>
 <Card title="Commercial terms" tag={<Tag>Illustrative use case</Tag>}><p>Surface payment terms and renewal notices with corresponding source clauses.</p><CTA href="/product/review" secondary>Explore evidence review</CTA></Card>
 <Card title="Review routing" tag={<Tag>Illustrative use case</Tag>}><p>Flag unclear or missing fields rather than inventing terms or treating silence as consent.</p><CTA href="/product/workflows" secondary>Explore workflows</CTA></Card></div></Section>
 <Section id="CT02" anchor="contracts-process" kicker="Intended workflow" title="Keep contract fields connected to their source." alt><ol className="steps">{[
 ['Capture','Retain the original agreement and document version.'],['Extract','Identify selected administrative and commercial fields.'],['Validate','Compare extracted values with original wording and page references.'],['Review','Escalate missing evidence and discrepancies to authorized reviewers.']
 ].map(([title,description],i)=><li key={title}><span className="step-number">{i+1}</span><h3>{title}</h3><p>{description}</p></li>)}</ol><div className="callout"><strong>Field extraction is not legal interpretation.</strong><p>Agreement validity, amendments, signatures and obligations require appropriate human review. Missing wording must not be inferred.</p></div></Section>
 <Section id="CT03" anchor="contracts-demo" kicker="Interactive contract preview" title="Inspect clauses before accepting extracted fields." description="Review six fictional fields, correct a payment-term discrepancy from the supplied clause, and keep missing renewal evidence unresolved."><ContractsDemo/></Section>
 <Section id="CT04" anchor="contracts-controls" kicker="Capability boundaries" title="Separate document evidence from legal decisions." alt><div className="grid three">
 <Card title="Field and clause comparison" tag={<Tag>UI preview</Tag>}><p>Inspect fixed excerpts and normalized values alongside original extraction.</p></Card>
 <Card title="Missing evidence" tag={<Tag>UI preview</Tag>}><p>Unspecified terms remain unknown. Correct only from supplied evidence.</p></Card>
 <Card title="Live contract workflows" tag={<Tag tone="planned">Planned</Tag>}><p>Actual contract extraction, clause search, amendment tracking, renewal alerts and persistent approval require separate implementation and verification.</p></Card></div></Section>
 <Section id="CT05" anchor="contracts-faq" kicker="Contracts FAQ" title="Understand the preview boundaries."><div className="faq-list">{[
 ['Can I upload my own agreement?','No. This preview uses fixed fictional excerpts and does not invoke OCR.'],
 ['Can the preview interpret legal obligations?','No. It compares sample fields against supplied text and does not determine legal meaning or validity.'],
 ['What if a renewal notice is missing?','The preview retains an unresolved missing-evidence state. It does not infer a notice period or schedule a renewal.'],
 ['Are edits stored or signed?','No. Changes are local and reset on reload. No approval or signature is available.']
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></Section>
 <section className="section section-alt"><div className="container"><div className="final-card"><span className="eyebrow">Explore more</span><h2>Connect agreement evidence with document review.</h2><p>Explore related extraction and workflow previews.</p><div className="actions"><CTA href="/product/review">Explore Visual Review</CTA><CTA href="/solutions/procurement" secondary>Explore procurement</CTA></div></div></div></section>
 </>}
