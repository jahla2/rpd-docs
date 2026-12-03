import {PublicHero} from '@/components/layout/PublicPage';
import {CTA,Card,Section,Tag} from '@/components/ui/primitives';
import {WorkflowsDemo} from './WorkflowsDemo';
export function WorkflowsPage(){return <>
 <PublicHero label="Product · Workflow automation" title="Document Workflows" description="Configure a controlled document processing path, test conditional routing and preserve versioned decisions before delivering structured data. Explore a local synthetic simulation."><CTA href="#workflows-demo">Try workflow preview</CTA><CTA href="/product/review" secondary>Explore visual review</CTA></PublicHero>
 <Section id="WF01" anchor="workflows-demo" kicker="Interactive product preview" title="Configure, version and simulate a workflow." description="Choose optional processing stages and delivery format, save a preview version, and compare clean, mismatched and unknown document paths. No actual jobs run."><WorkflowsDemo/></Section>
 <Section id="WF02" anchor="workflow-capabilities" kicker="Automation controls" title="Keep the important decisions explicit." alt><div className="grid three">{[
 ['Configurable stages','Enable optional document organization and select a delivery format.','UI preview'],
 ['Conditional routing','Route unknown classes and source discrepancies to manual review.','UI preview'],
 ['Mandatory validation','Never deliver unresolved source mismatches or unsupported classes.','UI preview'],
 ['Human approval','Require a local approval for validated documents if configured.','UI preview'],
 ['Version snapshots','Save immutable configuration versions and simulate a specific version.','UI preview'],
 ['Production workflow execution','Persistent workflows, scheduling, retries, job queues, credentials and integrations require backend work.','Planned']
 ].map(([title,description,status])=><Card key={title} title={title} tag={<Tag tone={status==='Planned'?'planned':'neutral'}>{status}</Tag>}><p>{description}</p></Card>)}</div></Section>
 <Section id="WF03" anchor="workflow-process" kicker="Intended workflow lifecycle" title="Design before enabling automation."><ol className="steps">{[['Configure','Set optional stages and approval requirements.'],['Version','Save a defined configuration without changing previous versions.'],['Simulate','Inspect deterministic sample paths and required gates.'],['Integrate','Connect approved workflow execution only after security and quality verification.']].map(([title,description],i)=><li key={title}><span className="step-number">{i+1}</span><h3>{title}</h3><p>{description}</p></li>)}</ol><div className="callout"><strong>Validation cannot be bypassed.</strong><p>Turning off optional approval for clean documents never permits unknown classes or source mismatches to reach delivery. The preview is not a production orchestration engine.</p></div></Section>
 <Section id="WF04" anchor="workflow-faq" kicker="Workflows FAQ" title="Understand the preview boundaries." alt><div className="faq-list">{[
 ['Can I publish a live workflow?','No. Saved configurations and simulations are local examples. They reset on reload.'],
 ['Can I test a previous version?','Yes. Select a saved version to simulate its immutable configuration rather than current draft changes.'],
 ['What happens when validation fails?','Delivery remains blocked and the document must go to review. The simulation cannot approve an unresolved mismatch or unknown class.'],
 ['Does this send JSON or CSV?','No. A ready outcome identifies a selected delivery format only. No files, API calls or webhook deliveries are produced.']
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></Section>
 <section className="section"><div className="container"><div className="final-card"><span className="eyebrow">Explore more</span><h2>Connect controlled workflows to financial reconciliation.</h2><p>Explore visual review and the planned reconciliation experience.</p><div className="actions"><CTA href="/product/review">Explore visual review</CTA><CTA href="/product/reconciliation" secondary>Explore reconciliation roadmap</CTA></div></div></div></section>
 </>}
