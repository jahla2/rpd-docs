import {PublicHero} from '@/components/layout/PublicPage';
import {CTA,Card,Section,Tag} from '@/components/ui/primitives';

const controls=[
 ['API key verification','Random API keys are verified using HMAC-SHA-256 with a configured pepper and constant-time comparison. Inactive and expired keys are rejected.'],
 ['Scoped access','The authenticated middleware checks route permissions and derives tenant identity from the validated key. This is not yet browser authentication.'],
 ['Request limiting','When the per-key limiter is configured, excess requests receive HTTP 429 and retry guidance.'],
 ['Storage organization','Local storage and S3-compatible archiving use tenant-specific paths. Imports retain SHA-256 digests; these are integrity records, not encryption.'],
 ['Storage transport','The S3 client defaults to secure transport but explicitly configured HTTP is supported for local use. Deployment-wide HTTPS is not established by this default.'],
 ['Role configuration','The database migration defines administrator, operator, reviewer and reader permission mappings for API keys. Workspace member management is pending.']
] as const;
const obligations=[
 ['Encryption at rest','Configure and verify disk, database, object-storage and backup encryption for the target deployment.'],
 ['Network and secrets','Enforce HTTPS, private service boundaries, secret management, key rotation and enabled API authentication.'],
 ['Retention and deletion','Approve retention periods, deletion workflows, backup expiry and any legal-hold requirements. No fixed period is promised.'],
 ['Hosting and subprocessors','Confirm hosting region, provider list, access arrangements and any external AI processing before accepting customer documents.'],
 ['Audit and recovery','Verify audit completeness, monitoring, incident response, backup restoration and recovery objectives.'],
 ['Independent assurance','No SOC 2, ISO 27001 or other certification, penetration-test result or legal compliance guarantee is claimed.']
] as const;
export function TrustPage(){return <>
 <PublicHero label="Company · Security & trust" title="Trust center" description="Understand the controls present in the RPD Docs source, deployment responsibilities and what still needs verification before customer data is processed."><CTA href="#trust-controls">Explore source-backed controls</CTA><CTA href="/contact" secondary>Contact RPD Docs</CTA></PublicHero>
 <Section id="TR01" anchor="trust-controls" kicker="Existing source" title="Security controls with clear boundaries." description="These capabilities are present in the repository. Source presence is not proof of a secured production deployment."><div className="grid three">{controls.map(([title,description])=><Card key={title} title={title} tag={<Tag>Existing source</Tag>}><p>{description}</p></Card>)}</div></Section>
 <Section id="TR02" anchor="trust-access" kicker="Access model" title="Separate responsibilities by permission." alt><div className="grid two">{[
 ['Administrator','All seeded API permissions, including key administration.'],
 ['Operator','Document and configuration read/write, reconciliation read/write.'],
 ['Reviewer','Read documents, configuration and reconciliation; review write.'],
 ['Reader','Read documents, configuration and reconciliation.']
 ].map(([title,description])=><Card key={title} title={title}><p>{description}</p></Card>)}</div><div className="callout"><strong>Enable authentication in every non-isolated environment.</strong><p>The source includes an authentication-disabled mode for local development. Tenant-wide isolation, session management and workspace authorization must be verified before release.</p><CTA href="/docs" secondary>Explore API permissions</CTA></div></Section>
 <Section id="TR03" anchor="trust-data" kicker="Document lifecycle" title="Treat evidence and access as separate controls."><ol className="steps">{[
 ['Receive','Preserve the original document and source references; the public preview accepts no files.'],
 ['Process','Create structured artifacts and review evidence; actual engine and service boundaries depend on deployment.'],
 ['Review','Use scoped access and deterministic validation before accepting financial output.'],
 ['Retain or remove','Apply an approved data lifecycle; retention, deletion and backup policies require verification.']
 ].map(([title,description],i)=><li key={title}><span className="step-number">{i+1}</span><h3>{title}</h3><p>{description}</p></li>)}</ol></Section>
 <Section id="TR04" anchor="trust-assurance" kicker="Deployment and assurance" title="What must be verified before production." alt><div className="grid three">{obligations.map(([title,description])=><Card key={title} title={title} tag={<Tag tone="planned">Verification required</Tag>}><p>{description}</p></Card>)}</div></Section>
 <Section id="TR05" anchor="trust-faq" kicker="Trust FAQ" title="Understand the security boundaries."><div className="faq-list">{[
 ['Can I upload confidential documents in this preview?','No. Public examples are synthetic, with no live upload or credential collection.'],
 ['Is encryption at rest guaranteed?','No. The source supports local and S3-compatible storage; the actual encryption configuration must be verified for each deployment.'],
 ['Is RPD Docs certified?','No certification or independent security assessment is asserted here.'],
 ['How long is my data retained?','No retention period or deletion guarantee has been approved for publication.'],
 ['Is this a live incident or vulnerability reporting channel?','No. The contact page is a local preview. An operational reporting channel must be established before launch.']
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></Section>
 <section className="section section-alt"><div className="container"><div className="final-card"><span className="eyebrow">Explore more</span><h2>Evaluate evidence before integrating.</h2><p>Review the documented API and evaluation limitations.</p><div className="actions"><CTA href="/docs">Developer documentation</CTA><CTA href="/benchmarks" secondary>Benchmark methodology</CTA></div></div></div></section>
 </>}
