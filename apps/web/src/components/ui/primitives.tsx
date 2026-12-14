import Link from 'next/link';
import type { ReactNode } from 'react';
import {Icon} from './Icon';
export function Brand() {return <Link className="brand" href="/" aria-label="RPD Docs home"><span className="brand-mark" aria-hidden="true"><i/><i/><i/></span><span>rpd<span className="brand-dot">.</span>docs</span></Link>}
export function CTA({href,children,secondary=false,onClick}: {href:string;children:ReactNode;secondary?:boolean;onClick?:()=>void}) {return <Link onClick={onClick} className={'button '+(secondary?'button-secondary':'button-primary')} href={href}>{children}</Link>}
export function Tag({children,tone='neutral'}:{children:ReactNode;tone?:'neutral'|'planned'|'success'}){return <span className={'tag tag-'+tone}>{children}</span>}
export function Section({id,anchor,kicker,title,description,children,alt=false}:{id:string;anchor:string;kicker?:string;title:string;description?:string;children:ReactNode;alt?:boolean}){return <section data-section={id} id={anchor} className={'section'+(alt?' section-alt':'')} aria-labelledby={anchor+'-heading'}><div className="container"><div className="section-heading">{kicker&&<span className="eyebrow">{kicker}</span>}<h2 id={anchor+'-heading'}>{title}</h2>{description&&<p>{description}</p>}</div>{children}</div></section>}
export function Card({title,children,tag,appearance='panel'}:{title:string;children:ReactNode;tag?:ReactNode;appearance?:'panel'|'plain'}){return <article className={appearance==='plain'?'card card-plain':'card'}>{tag}<h3>{title}</h3>{children}</article>}
export function Arrow(){return <Icon name="arrowUpRight" size="small"/>}
export function PreviewNotice(){return <div className="preview-notice"><span className="preview-dot" aria-hidden="true"/> Product preview · Synthetic examples only · No live uploads or payments</div>}
