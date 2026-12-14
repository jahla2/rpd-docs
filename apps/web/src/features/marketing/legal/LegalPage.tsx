import {PublicHero} from '@/components/layout/PublicPage';
import {CTA,Section,Tag} from '@/components/ui/primitives';
const privacy=[
 ['Data categories','Proposed scope includes account and contact information, authorized uploaded documents, extracted fields, review records, technical logs and configuration. Actual collection and storage must be verified before launch.'],
 ['Purposes and lawful basis','Proposed purposes are document processing, review, reconciliation, service operation and security. The responsible entity and applicable lawful bases require legal review.'],
 ['Retention and deletion','No retention period, deletion timetable or backup expiry policy has been approved. Confirm the lifecycle for original files, artifacts, logs and backups.'],
 ['Processors and transfers','Hosting locations, subprocessors, external AI services, transfer arrangements and applicable safeguards require confirmation.'],
 ['Rights and requests','Applicable rights and request procedures depend on jurisdiction and actual processing. Confirm the controller, identity-verification process and response channel.'],
 ['Security and contact','Review deployment security controls, incident notification obligations and official privacy contact details. The current contact interface does not transmit inquiries.']
] as const;
const terms=[
 ['Provider and eligibility','Confirm the contracting entity, eligible users, applicable law and service territory before publishing. The preview does not create an account or subscription.'],
 ['Accounts and access','Proposed responsibilities include authorized account use, safeguarding credentials and managing workspace permissions. Actual account terms depend on the authentication implementation.'],
 ['Acceptable use and documents','Users should have authority to process submitted documents and must not use the service for unlawful activities. Scope, prohibited use and document handling obligations require approval.'],
 ['Outputs and review','Extraction and reconciliation output requires appropriate validation. Do not treat illustrative results or benchmark targets as contractual guarantees.'],
 ['Charges and refunds','Pricing, billing, quotas, tax, renewal, cancellation and refund terms remain unapproved. No payment is accepted in this preview.'],
 ['Intellectual property and confidentiality','Confirm ownership, document licenses, confidentiality obligations and permitted processing rights with legal counsel.'],
 ['Liability, termination and disputes','Liability limitations, warranties, suspension, termination, data return, governing law and dispute processes are unresolved. No jurisdiction is asserted.']
] as const;
export function LegalPage({kind}:{kind:'privacy'|'terms'}){
 const isPrivacy=kind==='privacy';const title=isPrivacy?'Privacy policy':'Terms and conditions';const sections=isPrivacy?privacy:terms;
 return <><PublicHero label="Legal · Draft for review" title={title} description="This is an illustrative legal interface and review outline, not an effective policy or binding agreement. Company facts and legal approval are pending."/>
 <Section id="LG01" anchor="legal-draft" kicker="Draft review outline" title="Topics requiring confirmation."><div className="article-reading"><Tag tone="planned">Not approved for publication</Tag><nav aria-label="Draft contents" className="resource-stack">{sections.map(([heading],i)=><a key={heading} href={'#legal-topic-'+(i+1)}>{i+1}. {heading}</a>)}</nav>{sections.map(([heading,body],i)=><section key={heading} id={'legal-topic-'+(i+1)}><h3>{i+1}. {heading}</h3><p>{body}</p></section>)}</div></Section>
 <Section id="LG02" anchor="legal-review" kicker="Review boundary" title="Effective documents are pending." alt><p>No effective date, legal entity, governing jurisdiction or verified legal contact is asserted. This page is a draft; obtain qualified legal and owner approval before publication.</p><div className="actions"><CTA href={isPrivacy?'/terms':'/privacy'} secondary>{isPrivacy?'Terms draft':'Privacy draft'}</CTA><CTA href="/security">Trust center</CTA></div></Section></>
}
