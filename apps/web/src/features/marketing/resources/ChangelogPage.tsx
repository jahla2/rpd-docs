import {PublicHero} from '@/components/layout/PublicPage';
import {Card,CTA,Section,Tag} from '@/components/ui/primitives';
const checkpoints=[
 ['5c47d1dfe4c600f5b32a31295d9e9995b810b01e','Foundation acceptance regression','Improved field boundary contrast, responsive screenshots, keyboard focus and reduced-motion tests; corrected a Trust Center test selector.','47115440561'],
 ['abc08c66cf58aa9d3405141d5ab6617c057f3af3','Benchmark evidence page','Added a dedicated evaluation page distinguishing synthetic regression evidence from representative performance.','47100240146'],
 ['1a6706760c137a74475cfcbee416ab9ceba1031f','Documentation responsive refinement','Constrained endpoint-table scrolling and added expanded endpoint and landing acceptance coverage.','47099866699'],
 ['25c7181002db25c1d103545c089d2eb1714e2bcc','Reusable component showcase','Introduced shared controls, dialogs, tabs, data tables, local states and a development-only showcase.','47086022101']
] as const;
export function ChangelogPage(){return <>
 <PublicHero label="Resources · Repository history" title="Changelog" description="Source-backed development checkpoints, not released SaaS versions. No production release is announced here."/>
 <Section id="CL01" anchor="change-history" kicker="Verified development checkpoints" title="Changes in the development preview."><div className="resource-stack">{checkpoints.map(([sha,title,description,run])=><Card key={sha} title={title} tag={<Tag>3 December 2026 · Development</Tag>}><p>{description}</p><p className="muted">Revision {sha.slice(0,7)} · CI {run}</p><p><a href={'https://github.com/jahla2/rpd-docs/commit/'+sha}>Source commit {sha.slice(0,7)}</a> · <a href={'https://github.com/jahla2/rpd-docs/actions/runs/'+run}>Verification {run}</a></p></Card>)}</div></Section>
 <Section id="CL02" anchor="release-boundary" kicker="Release status" title="Production history is not available." alt><p>Development commits and test runs do not constitute commercial releases. Release notes, versioning, migrations and rollback information will be published only after release acceptance.</p><div className="actions"><CTA href="/status">Service status</CTA><CTA href="/blog" secondary>Read guides</CTA></div></Section></>
}
