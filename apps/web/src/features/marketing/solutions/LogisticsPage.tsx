import {PublicHero} from '@/components/layout/PublicPage';
import {CTA,Card,Section,Tag} from '@/components/ui/primitives';
import {LogisticsDemo} from './LogisticsDemo';
export function LogisticsPage(){return <>
 <PublicHero label="Solutions · Logistics" title="Logistics" description="Explore how packing lists, delivery receipts and shipment documents can support evidence-led receiving and exception review. Compare fictional document fields before updating downstream records."><CTA href="#logistics-demo">Try delivery comparison</CTA><CTA href="/solutions/procurement" secondary>Explore procurement</CTA></PublicHero>
 <Section id="LG01" anchor="logistics-use-cases" kicker="Logistics use cases" title="Turn shipment paperwork into reviewable records."><div className="grid three">
 <Card title="Shipment document capture" tag={<Tag>Illustrative use case</Tag>}><p>Identify shipment references, order references, item codes and quantities from packing lists and delivery documents.</p><CTA href="/product/extraction" secondary>Explore extraction</CTA></Card>
 <Card title="Document routing" tag={<Tag>Illustrative use case</Tag>}><p>Separate packing lists, receipts and unfamiliar document types before downstream processing.</p><CTA href="/product/classification" secondary>Explore classification</CTA></Card>
 <Card title="Receiving exceptions" tag={<Tag>Illustrative use case</Tag>}><p>Inspect reported shortages, excess quantities, damaged items and missing receipts with source references.</p><CTA href="/product/review" secondary>Explore visual review</CTA></Card>
 </div></Section>
 <Section id="LG02" anchor="logistics-process" kicker="Intended workflow" title="Keep every receiving discrepancy traceable." alt><ol className="steps">{[
 ['Capture','Preserve the original packing list and receipt.'],
 ['Normalize','Identify shipment, purchase order, item and unit of measure.'],
 ['Compare','Compare received and expected quantities; identify reported damage.'],
 ['Route for review','Flag mismatches and missing evidence before inventory or financial processing.']
 ].map(([title,description],i)=><li key={title}><span className="step-number">{i+1}</span><h3>{title}</h3><p>{description}</p></li>)}</ol><div className="callout"><strong>A matching count is not proof of delivery.</strong><p>Shipment identity, unit of measure, receipt evidence and physical inspection are separate checks. Missing receipts must not be treated as zero deliveries.</p></div></Section>
 <Section id="LG03" anchor="logistics-demo" kicker="Interactive logistics preview" title="Compare packing list and delivery receipt evidence." description="Choose a fictional scenario to inspect quantity differences, reported damage, mismatched shipment references and missing receipts."><LogisticsDemo/></Section>
 <Section id="LG04" anchor="logistics-controls" kicker="Capability boundaries" title="Separate document checks from warehouse operations." alt><div className="grid three">
 <Card title="Quantity comparison" tag={<Tag>UI preview</Tag>}><p>Compare integer quantities only when shipment, order, item and unit agree.</p></Card>
 <Card title="Source-linked exceptions" tag={<Tag>UI preview</Tag>}><p>Inspect fictional file and page references. Missing or mismatched evidence prevents comparison.</p></Card>
 <Card title="Live receiving workflows" tag={<Tag tone="planned">Planned</Tag>}><p>Warehouse integrations, actual inventory updates, partial-delivery aggregation and three-way matching require separate implementation and verification.</p></Card>
 </div></Section>
 <Section id="LG05" anchor="logistics-faq" kicker="Logistics FAQ" title="Understand the preview boundaries."><div className="faq-list">{[
 ['Can I upload a delivery receipt?','No. This page uses fixed fictional document fields and does not invoke OCR.'],
 ['Does an aligned result confirm delivery?','No. It only shows agreement of selected sample fields. Physical delivery, inspection and authorization are not verified.'],
 ['How are missing receipts handled?','The preview flags missing evidence and reports quantities as unknown rather than assuming zero.'],
 ['Does the preview update inventory?','No. No warehouse system or ERP receives any data from this preview.']
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></Section>
 <section className="section section-alt"><div className="container"><div className="final-card"><span className="eyebrow">Explore more</span><h2>Connect receiving evidence with procurement review.</h2><p>Explore document workflows and related purchasing controls.</p><div className="actions"><CTA href="/solutions/procurement">Explore Procurement</CTA><CTA href="/product/workflows" secondary>Explore workflows</CTA></div></div></div></section>
 </>}
