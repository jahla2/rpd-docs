import '@/styles/hero-engine.css';
import {CloudShader} from '@/components/ui/cloud-shader';
import {CTA} from '@/components/ui/primitives';
import {Icon} from '@/components/ui/Icon';
import {PreviewBoundary} from '@/components/ui/PreviewBoundary';
import {HeroIntelligenceEngine} from '../components/HeroIntelligenceEngine';

export function Hero(){
 return <section data-section="L02" className="hero hero-product-first hero-engine-first" aria-labelledby="hero-heading">
  <CloudShader/>
  <div className="container hero-product-layout">
   <div className="hero-copy">
    <h1 id="hero-heading">Turn complex documents into <span>reliable data.</span></h1>
    <p>Transform unstructured documents into structured data. Extract meaningful information, validate results against source evidence, and explore planned workflow automation.</p>
    <div className="actions hero-actions">
     <CTA href="#playground">Try a sample <Icon name="arrowRight"/></CTA>
     <a className="hero-secondary" href="#developers">Explore the API <Icon name="arrowUpRight" size="small"/></a>
    </div>
   </div>
   <PreviewBoundary><HeroIntelligenceEngine/></PreviewBoundary>
  </div>
 </section>;
}
