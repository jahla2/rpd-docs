import type { Metadata } from 'next';
import {LandingScrollReveal} from '@/features/marketing/components/LandingScrollReveal';
import {HeroMotionProvider} from '@/components/ui/HeroMotionPreference';
import { MarketingHeader } from '@/features/marketing/sections/MarketingHeader';
import { Hero } from '@/features/marketing/sections/Hero';
import { ExtractionPlayground } from '@/features/marketing/sections/ExtractionPlayground';
import { SupportedDocuments } from '@/features/marketing/sections/SupportedDocuments';
import { HowItWorks } from '@/features/marketing/sections/HowItWorks';
import { ProductFeatures } from '@/features/marketing/sections/ProductFeatures';
import { FinanceSection } from '@/features/marketing/sections/FinanceSection';
import { AdaptiveIntelligence } from '@/features/marketing/sections/AdaptiveIntelligence';
import { BenchmarkSection } from '@/features/marketing/sections/BenchmarkSection';
import { DevelopersSection } from '@/features/marketing/sections/DevelopersSection';
import { IntegrationsDeployment } from '@/features/marketing/sections/IntegrationsDeployment';
import { TrustSection } from '@/features/marketing/sections/TrustSection';
import { PricingPreview } from '@/features/marketing/sections/PricingPreview';
import { FAQ } from '@/features/marketing/sections/FAQ';
import { FinalCTA } from '@/features/marketing/sections/FinalCTA';
import { MarketingFooter } from '@/features/marketing/sections/MarketingFooter';
export const metadata: Metadata = {
 description: 'Explore RPD Docs, an evidence-first document intelligence platform for structured data extraction, classification, validation and planned workflow automation.',
 openGraph: {title:'RPD Docs | Document intelligence',description:'Turn complex documents into reliable data. Explore evidence-first document intelligence in the product preview.',type:'website'},
};
export default function Home(){return <HeroMotionProvider><LandingScrollReveal/><MarketingHeader/><main id="main" tabIndex={-1}><Hero/><ExtractionPlayground/><SupportedDocuments/><HowItWorks/><ProductFeatures/><FinanceSection/><AdaptiveIntelligence/><BenchmarkSection/><DevelopersSection/><IntegrationsDeployment/><TrustSection/><PricingPreview/><FAQ/><FinalCTA/></main><MarketingFooter/></HeroMotionProvider>}
