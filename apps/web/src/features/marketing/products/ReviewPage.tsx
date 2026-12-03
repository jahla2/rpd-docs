import {PublicHero} from '@/components/layout/PublicPage';
import {CTA,Card,Section,Tag} from '@/components/ui/primitives';
import {ReviewDemo} from './ReviewDemo';
export function ReviewPage(){return <>
 <PublicHero label="Product · Visual review" title="Visual Review" description="Compare extracted values with their original source, correct discrepancies and validate financial records before approval. Explore a local, fictional invoice review."><CTA href="#review-demo">Try visual review preview</CTA><CTA href="/product/extraction" secondary>Explore extraction</CTA></PublicHero>
 <Section id="RV01" anchor="review-demo" kicker="Interactive product preview" title="Review the evidence, not just the result." description="The sample starts with two incorrect extracted amounts that still balance. Verify the source values, correct the errors and approve only after validation passes."><ReviewDemo/></Section>
 <Section id="RV02" anchor="review-capabilities" kicker="Review controls" title="Make uncertainty visible." alt><div className="grid three">{[
 ['Source evidence','Select an extracted field or line item to inspect its original value.','UI preview'],
 ['Field and row correction','Compare original extraction, source and corrected values.','UI preview'],
 ['Financial validation','Check exact source values and reconcile line-item sums in integer cents.','UI preview'],
 ['Approval gates','Prevent local approval while issues or unsaved drafts remain.','UI preview'],
 ['Audit history','Inspect original and corrected values and the local approval event.','UI preview'],
 ['Persistent review workflow','Role-based review, versioned audit records and real document evidence require integration.','Planned']
 ].map(([title,description,status])=><Card key={title} title={title} tag={<Tag tone={status==='Planned'?'planned':'neutral'}>{status}</Tag>}><p>{description}</p></Card>)}</div></Section>
 <Section id="RV03" anchor="review-process" kicker="Intended review path" title="From exception to reviewed record."><ol className="steps">{[['Inspect','Compare the extraction to the original document.'],['Correct','Save an evidence-backed correction and preserve the original.'],['Validate','Check amounts, source matches and outstanding drafts.'],['Approve','Record a local review outcome only when all checks pass.']].map(([title,description],i)=><li key={title}><span className="step-number">{i+1}</span><h3>{title}</h3><p>{description}</p></li>)}</ol><div className="callout"><strong>A balanced total alone does not prove accuracy.</strong><p>Both initial wrong amounts reconcile mathematically but contradict the source. The preview checks each amount independently; production evidence and authorization must be validated during backend integration.</p></div></Section>
 <Section id="RV04" anchor="review-faq" kicker="Visual review FAQ" title="What can I verify?" alt><div className="faq-list">{[
 ['Does approval change real financial data?','No. This preview holds a fictional invoice and all review state in browser memory.'],
 ['Can I approve a mismatched value?','No. Source mismatches, invalid amounts, arithmetic errors and unsaved edits block local approval.'],
 ['What happens to original extracted values?','They are preserved separately from corrections. History shows saved changes and approval until reset or reload.'],
 ['Is this a production audit log?','No. Persistent audit events, user identities, permissions and evidence storage require backend implementation and security verification.']
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></Section>
 <section className="section"><div className="container"><div className="final-card"><span className="eyebrow">Explore more</span><h2>Connect review with the right workflow.</h2><p>Explore extraction and the planned workflow automation experience.</p><div className="actions"><CTA href="/product/extraction">Explore extraction</CTA><CTA href="/product/workflows" secondary>Explore workflows roadmap</CTA></div></div></div></section>
 </>}
