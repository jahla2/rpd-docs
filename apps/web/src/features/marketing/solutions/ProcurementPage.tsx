import {PublicHero} from '@/components/layout/PublicPage';
import {CTA,Card,Section,Tag} from '@/components/ui/primitives';
import {ProcurementDemo} from './ProcurementDemo';

export function ProcurementPage(){return <>
 <PublicHero label="Solutions · Procurement" title="Procurement" description="Explore how purchase orders, supplier invoices and document evidence can support procurement review. Compare fictional order and invoice lines before downstream processing."><CTA href="#procurement-demo">Try order comparison</CTA><CTA href="/solutions/finance" secondary>Explore finance and AP</CTA></PublicHero>
 <Section id="PR01" anchor="procurement-use-cases" kicker="Procurement use cases" title="Make purchasing documents easier to review."><div className="grid three">
  <Card title="Purchase order capture" tag={<Tag>Illustrative use case</Tag>}><p>Identify supplier, order reference, item codes, quantities and unit prices.</p><CTA href="/product/extraction" secondary>Explore extraction</CTA></Card>
  <Card title="Supplier document routing" tag={<Tag>Illustrative use case</Tag>}><p>Separate invoices, purchase orders and unfamiliar documents for review.</p><CTA href="/product/classification" secondary>Explore classification</CTA></Card>
  <Card title="Invoice comparison" tag={<Tag>Illustrative use case</Tag>}><p>Compare exact identifiers and quantities; highlight price differences without automatically approving a purchase.</p><CTA href="/product/review" secondary>Explore visual review</CTA></Card>
 </div></Section>
 <Section id="PR02" anchor="procurement-process" kicker="Intended workflow" title="Keep the purchasing decision evidence-led." alt><ol className="steps">{[
  ['Capture','Retain original supplier documents and classify their purpose.'],
  ['Normalize','Identify order and item references, currency and quantities.'],
  ['Compare','Inspect identity, quantity and unit price differences.'],
  ['Route for review','Send discrepancies to a reviewer; check delivery and authorization before posting.']
 ].map(([title,description],i)=><li key={title}><span className="step-number">{i+1}</span><h3>{title}</h3><p>{description}</p></li>)}</ol><div className="callout"><strong>Matching amounts do not establish purchasing authorization.</strong><p>Goods receipt, duplicate checks and approval policies are separate controls.</p></div></Section>
 <Section id="PR03" anchor="procurement-demo" kicker="Interactive procurement preview" title="Compare purchase order and invoice evidence." description="Switch among fictional examples to inspect matching fields, quantity differences, unit price differences and incorrect order references."><ProcurementDemo/></Section>
 <Section id="PR04" anchor="procurement-controls" kicker="Capability boundaries" title="Separate previews from operational controls." alt><div className="grid three">
  <Card title="Two-document comparison" tag={<Tag>UI preview</Tag>}><p>Fixed examples compare supplier, PO reference, item, currency, quantity and unit price. Amounts use integer cents.</p></Card>
  <Card title="Evidence and exceptions" tag={<Tag>UI preview</Tag>}><p>Sample file and page references remain visible. Discrepancies are flagged; an aligned result is not an approval.</p></Card>
  <Card title="Three-way matching" tag={<Tag tone="planned">Planned</Tag>}><p>Live PO, goods receipt and invoice matching, supplier master integration and persistent purchasing approvals require backend implementation and verification.</p></Card>
 </div></Section>
 <Section id="PR05" anchor="procurement-faq" kicker="Procurement FAQ" title="What does this preview support?"><div className="faq-list">{[
  ['Can I upload a purchase order?','No. The example uses fixed fictional documents and does not invoke OCR.'],
  ['Does an aligned invoice mean it is approved?','No. It means only that the displayed sample fields agree. Receipt evidence and authorization are not checked.'],
  ['Is three-way matching implemented here?','No. This example compares a purchase order and invoice only. Goods receipt matching is planned.']
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></Section>
 <section className="section section-alt"><div className="container"><div className="final-card"><span className="eyebrow">Explore more</span><h2>Connect procurement review with finance.</h2><p>Explore existing finance and workflow previews.</p><div className="actions"><CTA href="/solutions/finance">Explore Finance & AP</CTA><CTA href="/product/workflows" secondary>Explore workflows</CTA></div></div></div></section>
 </>}
