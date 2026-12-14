import type { Metadata } from 'next';
import { MarketingHeader } from '@/features/marketing/sections/MarketingHeader';
import { MarketingFooter } from '@/features/marketing/sections/MarketingFooter';
import { PricingPage } from '@/features/marketing/pricing/PricingPage';
export const metadata:Metadata={title:'Pricing preview | RPD Docs',description:'Compare proposed RPD Docs plans and estimate illustrative document usage. Commercial prices are pending.',robots:{index:false,follow:false}};
export default function Pricing(){return <><MarketingHeader/><main id="main" tabIndex={-1}><PricingPage/></main><MarketingFooter/></>}
