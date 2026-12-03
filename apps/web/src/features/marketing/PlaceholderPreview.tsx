import {PublicPage,PublicHero} from '@/components/layout/PublicPage';
import {CTA,Tag} from '@/components/ui/primitives';
export function PlaceholderPreview({title}:{title:string}){
 return <PublicPage><PublicHero label="Coming soon" title={title} description="This route is wired and its full interface is planned in the UI roadmap. No sign-in, payments, file uploads or submissions are available here."><CTA href="/#playground">Explore sample</CTA><CTA href="/" secondary>Back to home</CTA></PublicHero><section className="section"><div className="container"><div className="callout"><Tag tone="planned">Navigation preview</Tag><h2>Interface in development</h2><p>The shared navigation remains available while this page is being built. This is not a live feature.</p></div></div></section></PublicPage>;
}
