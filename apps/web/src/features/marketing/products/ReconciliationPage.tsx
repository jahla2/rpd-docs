import {PublicHero} from '@/components/layout/PublicPage';
import {CTA,Card,Section,Tag} from '@/components/ui/primitives';
import {ReconciliationDemo} from './ReconciliationDemo';
export function ReconciliationPage(){return <>
 <PublicHero label="Product · Financial reconciliation" title="ERP Reconciliation" description="Compare extracted invoices and supplier statement transactions with ERP records, inspect exceptions and review evidence before approving structured output. Explore a fictional dataset."><CTA href="#reconciliation-demo">Try reconciliation preview</CTA><CTA href="/product/review" secondary>Explore visual review</CTA></PublicHero>
 <Section id="RC01" anchor="reconciliation-demo" kicker="Interactive product preview" title="Match the records. Resolve the exceptions." description="Load a synthetic ERP dataset, compare source and extracted amounts, resolve a discrepancy and missing records with fixed sample evidence, then approve the local CSV preview."><ReconciliationDemo/></Section>
 <Section id="RC02" anchor="reconciliation-capabilities" kicker="Finance controls" title="Keep every match traceable." alt><div className="grid three">{[
 ['ERP import mapping','Inspect a fixed supplier, reference, currency and amount example.','UI preview'],
 ['Exact-key matching','Compare document transactions and ERP records by their full identity.','UI preview'],
 ['Discrepancy detection','Check both source evidence and ERP amounts using integer cents.','UI preview'],
 ['Exception resolution','Correct a sample extraction or load missing fictional source and ERP records.','UI preview'],
 ['Approval and CSV preview','Require complete matches before approval; show source-linked output rows.','UI preview'],
 ['Production ERP integration','Live import, configurable matching rules, authorization and persistent export require verified integration.','Planned']
 ].map(([title,description,status])=><Card key={title} title={title} tag={<Tag tone={status==='Planned'?'planned':'neutral'}>{status}</Tag>}><p>{description}</p></Card>)}</div></Section>
 <Section id="RC03" anchor="reconciliation-process" kicker="Intended finance workflow" title="From document evidence to a reviewed match."><ol className="steps">{[['Import','Map approved ERP records and document transaction identifiers.'],['Match','Compare supplier, reference, currency and amounts.'],['Resolve','Inspect source discrepancies and missing or ambiguous records.'],['Approve','Prepare a reviewed, source-linked output only after validation.']].map(([title,description],i)=><li key={title}><span className="step-number">{i+1}</span><h3>{title}</h3><p>{description}</p></li>)}</ol><div className="callout"><strong>Never treat an amount alone as a match.</strong><p>Duplicate keys, different currencies, missing records and source mismatches cannot be accepted by the illustrative policy. Real matching behavior must be verified with labeled financial datasets.</p></div></Section>
 <Section id="RC04" anchor="reconciliation-faq" kicker="Reconciliation FAQ" title="Understand the preview boundaries." alt><div className="faq-list">{[
 ['Can I import my own ERP file?','No. The page loads fixed fictional ERP records in memory, not actual CSV uploads.'],
 ['Can I match two records by amount alone?','No. The preview matches exact supplier, reference and currency, rejects ambiguous keys, and requires the extracted amount to equal both source evidence and the ERP amount.'],
 ['What happens to unresolved exceptions?','They block local approval and the export preview. The sample only resolves exceptions using supplied fictional evidence and supplemental records.'],
 ['Does approval update my ERP?','No. The CSV is a text preview only; there is no persistent approval, file transfer or ERP integration.']
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></Section>
 <section className="section"><div className="container"><div className="final-card"><span className="eyebrow">Explore more</span><h2>Connect document intelligence with financial workflows.</h2><p>Explore workflow configuration and the planned finance solution.</p><div className="actions"><CTA href="/product/workflows">Explore workflows</CTA><CTA href="/solutions/finance" secondary>Explore finance solution roadmap</CTA></div></div></div></section>
 </>}
