import Link from 'next/link';
import { Brand } from '@/components/ui/primitives';
import {HeroMotionPreference} from '@/components/ui/HeroMotionPreference';
import { navGroups } from '../navigation';
export function MarketingFooter(){return <footer data-section="L16" className="footer"><div className="container"><div className="footer-grid"><div><Brand/><p>Evidence-first document intelligence.<br/>Product preview.</p></div>{navGroups.map(g=><div key={g.label}><h2>{g.label}</h2>{g.links.filter(([,u])=>!u.includes('#')).map(([n,u])=><Link key={u} href={u}>{n}</Link>)}</div>)}</div><div className="footer-bottom"><span>RPD Docs · Development preview</span><div><Link href="/pricing">Pricing</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><HeroMotionPreference/></div></div></div></footer>}
