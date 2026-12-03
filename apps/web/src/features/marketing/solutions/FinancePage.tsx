import {PublicHero} from '@/components/layout/PublicPage';
import {CTA,Card,Section,Tag} from '@/components/ui/primitives';
import {ReconciliationDemo} from '@/features/marketing/products/ReconciliationDemo';

const useCases=[
 {title:'Invoice capture',description:'Turn invoice references, supplier details, totals and line items into structured fields for validation.',href:'/product/extraction',link:'Explore document extraction'},
 {title:'Supplier statement reconciliation',description:'Compare statement transactions against AP ledger records, retaining the source reference for each match.',href:'/product/reconciliation',link:'Explore ERP reconciliation'},
 {title:'Exception review',description:'Inspect amount discrepancies, missing records and uncertain fields before accepting an output.',href:'/product/review',link:'Explore visual review'}
] as const;
const stages=[
 ['Capture','Receive invoice PDFs and supplier statements; preserve the original document.'],
 ['Extract and validate','Normalize references, currencies and amounts, and retain source evidence.'],
 ['Reconcile','Compare supplier, reference and currency before checking amounts against ERP records.'],
 ['Review and export','Resolve discrepancies from evidence, then prepare reviewed output for downstream use.']
] as const;
export function FinancePage(){return <>
 <PublicHero label="Solutions · Finance & AP" title="Finance & Accounts Payable" description="Move from invoices and supplier statements to traceable financial records. Explore how extraction, validation and reconciliation can support accounts payable teams with a fictional example.">
  <CTA href="#finance-demo">Try AP reconciliation preview</CTA><CTA href="/product/extraction" secondary>Explore extraction</CTA>
 </PublicHero>
 <Section id="FA01" anchor="finance-use-cases" kicker="Finance use cases" title="Bring document evidence into the AP workflow." description="Focus on reviewable records rather than an unsupported promise of straight-through processing.">
  <div className="grid three">{useCases.map(item=><Card key={item.title} title={item.title} tag={<Tag>Illustrative use case</Tag>}><p>{item.description}</p><CTA href={item.href} secondary>{item.link}</CTA></Card>)}</div>
 </Section>
 <Section id="FA02" anchor="finance-process" kicker="Intended AP workflow" title="From source document to reviewed output." alt>
  <ol className="steps">{stages.map(([title,description],index)=><li key={title}><span className="step-number">{index+1}</span><h3>{title}</h3><p>{description}</p></li>)}</ol>
  <div className="callout"><strong>Financial controls come before automation.</strong><p>Keep original values, compare currencies and identifiers, and route duplicates, amount differences or missing evidence to review. A matching amount alone does not establish a valid match.</p></div>
 </Section>
 <Section id="FA03" anchor="finance-demo" kicker="Interactive AP preview" title="Investigate a fictional reconciliation batch." description="Load the fixed sample ledger, inspect invoice and statement evidence, resolve discrepancies and missing records, then approve a local CSV preview. No actual documents, ERP connection or payments.">
  <ReconciliationDemo/>
 </Section>
 <Section id="FA04" anchor="finance-controls" kicker="Capability boundaries" title="Know what the preview demonstrates." alt>
  <div className="grid three">
   <Card title="Evidence and validation" tag={<Tag>UI preview</Tag>}><p>Inspect sample source files and page references. Corrections use fixed evidence; the preview compares amounts using integer cents.</p></Card>
   <Card title="Financial exception handling" tag={<Tag>UI preview</Tag>}><p>Missing source records, missing ERP records and discrepancies block local approval. Ambiguous identifiers are not automatically accepted.</p></Card>
   <Card title="Live AP operations" tag={<Tag tone="planned">Integration pending</Tag>}><p>Actual document uploads, tenant authorization, persistent reviews and live ERP connections require verified integration. Purchase order and goods-receipt three-way matching is planned, not demonstrated here.</p></Card>
  </div>
 </Section>
 <Section id="FA05" anchor="finance-faq" kicker="Finance FAQ" title="Understand the limits before integrating.">
  <div className="faq-list">{[
   ['Can I process my own invoices here?','No. This public preview uses fixed fictional records. It does not send a file to OCR or an ERP.'],
   ['Can I approve an unresolved exception?','No. The local preview requires all records to match and source amounts to agree before approval.'],
   ['Does approval make a payment or update the ledger?','No. Approval only changes local preview state. The CSV is illustrative text, not a financial posting or payment.'],
   ['Does this demonstrate three-way matching?','No. PO, goods receipt and invoice three-way matching is a planned capability; this preview compares document records against a fictional ERP dataset.']
  ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div>
 </Section>
 <section className="section section-alt"><div className="container"><div className="final-card"><span className="eyebrow">Explore the platform</span><h2>Design a reviewable finance workflow.</h2><p>Explore the existing product previews and planned routing controls.</p><div className="actions"><CTA href="/product/workflows">Explore document workflows</CTA><CTA href="/contact" secondary>Contact RPD Docs</CTA></div></div></div></section>
 </>}
