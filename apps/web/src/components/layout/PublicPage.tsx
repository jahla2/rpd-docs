import type { ReactNode } from 'react';
import { MarketingHeader } from '@/features/marketing/sections/MarketingHeader';
import { MarketingFooter } from '@/features/marketing/sections/MarketingFooter';
import { Tag } from '@/components/ui/primitives';
export function PublicPage({children}:{children:ReactNode}){return <><MarketingHeader/><main id="main" tabIndex={-1}>{children}</main><MarketingFooter/></>}
export function PublicHero({label,title,description,children}:{label:string;title:string;description:string;children?:ReactNode}){return <section className="public-hero" aria-labelledby="public-title"><div className="container"><Tag>{label}</Tag><h1 id="public-title">{title}</h1><p>{description}</p>{children&&<div className="actions center">{children}</div>}</div></section>}
