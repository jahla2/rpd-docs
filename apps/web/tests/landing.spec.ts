import { test,expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { previewRoutes } from '../src/features/marketing/navigation';
for(const width of [320,375,390,768,1024,1440]){
 test('Landing sections excluding retired L03 at '+width+'px',async({page},info)=>{await page.setViewportSize({width,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await expect(page.locator('[data-section]')).toHaveCount(15);await expect(page.locator('[data-section="L03"],#playground')).toHaveCount(0);for(let i=1;i<=16;i++){if(i===3)continue;const id='L'+String(i).padStart(2,'0');const section=page.locator('[data-section="'+id+'"]');await section.scrollIntoViewIfNeeded();await expect(section).toBeVisible();expect(await page.locator('.skip-link').evaluate(el=>getComputedStyle(el).clipPath)).not.toBe('none');expect(await section.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=window.innerWidth+1})).toBe(true);if(width===390||width===1440)await section.screenshot({path:info.outputPath(id+'.png')});}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);if(width===390||width===1440){await page.screenshot({path:info.outputPath('landing.png'),fullPage:true});const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(results.violations).toEqual([])}});
}
test('standalone sample switch, evidence, JSON, FAQ and keyboard',async({page})=>{await page.goto('/playground');await page.locator('#playground').getByRole('combobox',{name:/Sample document/}).selectOption('statement');await page.getByRole('button',{name:/Closing balance/}).click();await expect(page.getByRole('img',{name:/highlighted Closing balance/})).toBeVisible();await page.getByRole('button',{name:'JSON',exact:true}).click();await expect(page.locator('#playground pre')).toContainText('513.35');await page.getByRole('button',{name:'Fields',exact:true}).click();await expect(page.getByRole('button',{name:/Closing balance/})).toHaveAttribute('aria-pressed','true');await page.goto('/');const faq=page.locator('#faq summary').first();await faq.focus();await page.keyboard.press('Enter');await expect(page.locator('#faq details').first()).toHaveAttribute('open','');});
test('mobile drawer focus, escape and navigation',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');const menu=page.getByRole('button',{name:/Menu/});await menu.click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();await expect(menu).toBeFocused();await menu.click();await page.getByRole('dialog').getByRole('link',{name:'Pricing',exact:true}).click();await expect(page).toHaveURL(/pricing/);await expect(page.getByRole('heading',{name:'Pricing'})).toBeVisible()});
test('desktop navigation and all preview routes',async({page,request})=>{await page.setViewportSize({width:1440,height:900});await page.goto('/');await page.getByRole('button',{name:'Product',exact:true}).click();await expect(page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:/Extraction/})).toBeVisible();await page.keyboard.press('Escape');for(const route of Object.keys(previewRoutes)){const response=await request.get(route);expect(response.status(),route).toBe(200)}const response=await request.get('/app');expect(response.status()).toBe(404)});
test('copy sample JSON with permitted clipboard',async({page,context})=>{await context.grantPermissions(['clipboard-read','clipboard-write']);await page.goto('/playground');await page.getByRole('button',{name:'Copy JSON',exact:true}).click();await expect(page.locator('#playground [role=status]')).toHaveText('Sample JSON copied.');expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('INV-001')});
test('landscape and 200 percent equivalent reflow',async({page})=>{for(const [width,height] of [[844,390],[720,450]]){await page.setViewportSize({width,height});await page.goto('/');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}});


test('mobile get started closes drawer and opens registration',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('button',{name:/Menu/}).click();await page.getByRole('dialog').getByRole('link',{name:'Get started'}).click();await expect(page.getByRole('dialog')).not.toBeVisible();await expect(page).toHaveURL('/signup')});

for(const width of [390,1440]){
 test('skip link is hidden until keyboard focus and transfers focus at '+width,async({page})=>{await page.setViewportSize({width,height:844});await page.goto('/');const skip=page.locator('.skip-link');expect(await skip.evaluate(el=>getComputedStyle(el).clipPath)).not.toBe('none');await page.keyboard.press('Tab');await expect(skip).toBeFocused();expect(await skip.evaluate(el=>getComputedStyle(el).clipPath)).toBe('none');await page.keyboard.press('Enter');await expect(page.locator('#main')).toBeFocused();expect(await skip.evaluate(el=>getComputedStyle(el).clipPath)).not.toBe('none');await expect(page).toHaveURL(/#main$/);});
}
test('mobile dialog closes when resizing to desktop',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('button',{name:/Menu/}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.setViewportSize({width:1440,height:900});await expect(page.getByRole('dialog')).not.toBeVisible();await expect(page.getByRole('navigation',{name:'Main navigation'})).toBeVisible()});
test('not found route gives recoverable navigation',async({page})=>{const response=await page.goto('/unknown-preview-route');expect(response?.status()).toBe(404);await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();await page.getByRole('link',{name:'Return to home'}).click();await expect(page.getByRole('heading',{level:1})).toHaveText('Turn complex documents into reliable data.');});
test('clipboard failure remains local and recoverable',async({page})=>{await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('Denied'))}})});await page.goto('/playground');await page.getByRole('button',{name:'Copy JSON',exact:true}).click();await expect(page.locator('#playground [role=status]')).toContainText('Copy unavailable');await expect(page.locator('#playground pre')).toContainText('INV-001');});


test('landing acceptance: preview metadata and keyboard reflow',async({page},info)=>{
 await page.setViewportSize({width:720,height:450});
 await page.goto('/');
 await expect(page).toHaveTitle(/RPD Docs/);
 await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
 await expect(page.locator('meta[name="description"]')).not.toHaveAttribute('content','');
 await expect(page.getByRole('heading',{level:1})).toHaveCount(1);
 await page.keyboard.press('Tab');await expect(page.locator('.skip-link')).toBeFocused();
 await page.keyboard.press('Enter');await expect(page.locator('#main')).toBeFocused();
 const faq=page.locator('#faq summary').first();await faq.focus();await page.keyboard.press('Enter');
 await expect(page.locator('#faq details').first()).toHaveAttribute('open','');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
 await page.screenshot({path:info.outputPath('landing-720-reflow.png'),fullPage:true});
});

for(const reducedMotion of ['no-preference','reduce'] as const){
 test('landing shared disclosure icon and CTA at '+reducedMotion,async({page},info)=>{
  await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion});await page.goto('/');
  const details=page.locator('#faq details').first();const summary=details.locator('summary');const icon=summary.locator('svg[data-icon="plus"]');
  await expect(icon).toHaveAttribute('aria-hidden','true');await expect(icon).toHaveCSS('width','16px');
  expect(await icon.evaluate(el=>parseFloat(getComputedStyle(el).transitionDuration)>0)).toBe(reducedMotion==='no-preference');
  await summary.focus();await page.keyboard.press('Enter');await expect(details).toHaveAttribute('open','');
  await expect.poll(()=>icon.evaluate(el=>Math.round(new DOMMatrixReadOnly(getComputedStyle(el).transform).a*100))).toBe(71);
  await details.screenshot({path:info.outputPath('faq-open-'+reducedMotion+'.png')});
  await page.keyboard.press('Enter');await expect(details).not.toHaveAttribute('open','');
  await expect.poll(()=>icon.evaluate(el=>Math.round(new DOMMatrixReadOnly(getComputedStyle(el).transform).a*100))).toBe(100);
  const final=page.locator('[data-section="L15"]').getByRole('link',{name:'Try a sample',exact:true});
  await expect(final.locator('svg[data-icon="arrowRight"]')).toHaveAttribute('aria-hidden','true');await final.click();await expect(page).toHaveURL('/playground');
 });
}

for(const width of [320,390,768,1440]){
 test('H3D hero links to standalone sample at '+width+'px',async({page},info)=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width,height:900});const requests:string[]=[];page.on('request',r=>requests.push(r.url()));await page.goto('/');
  const hero=page.locator('[data-section="L02"]'),engine=hero.locator('.hero-engine'),sample=page.locator('#playground');
  await expect(hero.getByRole('heading',{level:1})).toHaveText('Turn complex documents into reliable data.');await expect(engine).toBeVisible();await expect(engine.getByRole('heading',{name:'Document intelligence engine'})).toBeVisible();
  await expect(engine).toContainText('No live processing or measured runtime.');await expect(engine.locator('.engine-scene')).toHaveAttribute('aria-hidden','true');
  await expect(engine.locator('.engine-slab')).toHaveCount(5);await expect(engine.locator('.engine-particle-in')).toHaveCount(12);await expect(engine.locator('.engine-particle-out')).toHaveCount(12);
  await expect(engine.locator('.engine-output')).toContainText('"invoice_number":');await expect(engine.locator('.engine-output')).toContainText('"1250.00"');
  const primary=hero.getByRole('link',{name:'Try a sample',exact:true});const secondary=hero.getByRole('link',{name:'Explore the API',exact:true});
  await expect(primary).toHaveClass(/button-primary/);await expect(secondary).not.toHaveClass(/button-primary/);await expect(secondary).toHaveAttribute('href','#developers');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width===390||width===1440)await engine.screenshot({path:info.outputPath('h3d-static-'+width+'.png')});
  await primary.focus();await page.keyboard.press('Enter');await expect(page).toHaveURL('/playground');await expect(sample.getByLabel('Sample document')).toBeVisible();
  await sample.getByLabel('Sample document').selectOption('statement');await sample.getByRole('button',{name:/Closing balance/}).focus();await page.keyboard.press('Enter');
  await expect(sample.getByRole('img',{name:/highlighted Closing balance/})).toBeVisible();await expect(sample.getByRole('button',{name:/Closing balance/})).toHaveAttribute('aria-pressed','true');
  await page.goBack();await expect(engine.locator('.engine-output')).toContainText('"INV-001"');await expect(page.locator('#playground')).toHaveCount(0);
  const origin=new URL(page.url()).origin;expect(requests.filter(url=>{const u=new URL(url);return /^https?:$/.test(u.protocol)&&(u.origin!==origin||u.pathname.startsWith('/api/'))})).toEqual([]);
 });
}

for(const width of [390,1440]){
 test('D3 simplified marketing groups preserve capability boundaries at '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});await page.goto('/');
  const coverage=page.locator('#document-types');await expect(coverage.getByRole('heading',{name:'Document coverage: current and planned'})).toBeVisible();await expect(coverage.locator('.tag')).toHaveCount(0);await expect(coverage.locator('.card-plain')).toHaveCount(3);
  const features=page.locator('#features');await expect(features.locator('.tag')).toHaveCount(0);await expect(features.locator('.capability-context')).toHaveCount(6);await expect(features.getByText('MVP foundation',{exact:true})).toHaveCount(2);await expect(features.getByText('Planned',{exact:true})).toHaveCount(3);await expect(features.getByText('Planned UI',{exact:true})).toBeVisible();
  for(const anchor of ['adaptive','benchmarks','pricing-preview','integrations'])await expect(page.locator('#'+anchor+' .tag')).toHaveCount(0);
  await expect(page.locator('#pricing-preview')).toContainText('All tiers are concepts');await expect(page.locator('#benchmarks')).toContainText('Engineering targets, not measured results');await expect(page.locator('#finance')).toContainText('No transaction has been approved.');await expect(page.locator('.preview-notice')).toContainText('No live uploads or payments');
  await expect(features.locator('.card-plain').first()).toHaveCSS('box-shadow','none');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await features.screenshot({path:info.outputPath('d3-features-'+width+'.png')});await page.locator('#pricing-preview').screenshot({path:info.outputPath('d3-pricing-'+width+'.png')});
  await features.getByRole('link',{name:'Explore extraction',exact:true}).click();await expect(page).toHaveURL('/product/extraction');await expect(page.locator('#extraction-capabilities .capability-context')).toHaveCount(6);await expect(page.locator('#extraction-types .tag')).toHaveCount(0);
  await page.goto('/pricing');await expect(page.locator('.pricing-grid article')).toHaveCount(4);await expect(page.locator('.pricing-grid .capability-context')).toHaveCount(4);await expect(page.locator('.pricing-hero')).toContainText('No paid pricing or subscriptions are available yet.');
  await page.goto('/solutions/finance');await expect(page.locator('#finance-use-cases .tag')).toHaveCount(0);await expect(page.locator('#finance-controls')).toContainText('Integration pending');await expect(page.locator('#finance-demo')).toContainText('No actual documents, ERP connection or payments.');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });
}

test('D5 clipboard pending prevents duplicate writes and stale feedback',async({page})=>{
 await page.addInitScript(()=>{let calls=0;let finish:(()=>void)|undefined;Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>{calls++;return new Promise<void>(resolve=>{finish=resolve})}}});Object.defineProperty(window,'__copyProbe',{value:{count:()=>calls,resolve:()=>finish?.()}})});
 await page.goto('/playground');const playground=page.locator('#playground');const copy=playground.getByRole('button',{name:'Copy JSON',exact:true});await copy.click();const pending=playground.getByRole('button',{name:'Copying…',exact:true});await expect(pending).toBeDisabled();await expect(pending).toHaveAttribute('aria-busy','true');
 await pending.evaluate(el=>(el as HTMLButtonElement).click());
 const count=()=>page.evaluate(()=> (window as unknown as {__copyProbe:{count:()=>number}}).__copyProbe.count());expect(await count()).toBe(1);
 await playground.getByLabel('Sample document').selectOption('statement');await page.evaluate(()=> (window as unknown as {__copyProbe:{resolve:()=>void}}).__copyProbe.resolve());await expect(copy).toBeEnabled();await expect(playground.locator('[role=status]')).toHaveText('');
 await copy.click();await expect(pending).toBeDisabled();expect(await count()).toBe(2);await page.evaluate(()=> (window as unknown as {__copyProbe:{resolve:()=>void}}).__copyProbe.resolve());await expect(playground.locator('[role=status]')).toHaveText('Sample JSON copied.');await expect(copy).toBeEnabled();
});

test('H3D continuous timeline, orange particles and offscreen suspension',async({page},info)=>{
 await page.setViewportSize({width:1440,height:900});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');
 const hero=page.locator('[data-section="L02"]'),engine=hero.locator('.hero-engine');await engine.scrollIntoViewIfNeeded();await expect(engine).toHaveAttribute('data-motion','running');
 const slab=engine.locator('.engine-slab').first(),scan=engine.locator('.engine-scan');
 await expect(slab).toHaveCSS('animation-iteration-count','infinite');await expect(scan).toHaveCSS('animation-duration','6s');
 await expect(engine.locator('.engine-particle-in').first()).toHaveAttribute('fill','#F97316');
 await expect(engine.locator('.engine-particle-out').first()).toHaveCSS('animation-iteration-count','infinite');
 await expect(hero.locator('.hero-cloud-layer')).toHaveCount(1);await expect(hero.locator('.hero-cloud-canvas')).toHaveAttribute('aria-hidden','true');
 await expect.poll(()=>scan.evaluate(el=>Number(el.getAnimations()[0]?.currentTime??0))).toBeGreaterThan(0);
 // Seek decorative CSS timelines to representative stages without adding a test-only production clock.
 for(const [ms,name] of [[600,'detect'],[1800,'ocr'],[3000,'tables'],[4200,'validate'],[5400,'json']] as const){
  await engine.evaluate((el,time)=>{for(const animation of el.getAnimations({subtree:true})){animation.pause();animation.currentTime=time}},ms);
  await expect(engine.locator('.engine-live-label[data-phase="'+name+'"]')).toHaveCSS('opacity','1');
  await expect(engine.locator('[data-layer="'+name+'"] .engine-layer-edge').first()).toHaveCSS('opacity','1');
  await engine.screenshot({path:info.outputPath('h3d-'+name+'.png')});
 }
 await engine.evaluate(el=>{for(const animation of el.getAnimations({subtree:true})){animation.currentTime=6100;animation.play()}});
 expect(await scan.evaluate(el=>Number(el.getAnimations()[0]?.effect?.getComputedTiming().currentIteration))).toBeGreaterThanOrEqual(1);
 await page.locator('footer').scrollIntoViewIfNeeded();await expect(engine).toHaveAttribute('data-motion','paused');await expect(scan).toHaveCSS('animation-play-state','paused');
 await engine.scrollIntoViewIfNeeded();await expect(engine).toHaveAttribute('data-motion','running');await expect(scan).toHaveCSS('animation-play-state','running');
});
test('H3D system and footer reduced motion keep static scene and playground usable',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});await page.goto('/');
 const engine=page.locator('.hero-engine'),scan=engine.locator('.engine-scan'),preference=page.locator('footer').getByRole('button',{name:'Reduce motion',exact:true});
 await engine.scrollIntoViewIfNeeded();await expect(engine).toHaveAttribute('data-motion','static');await expect(scan).toHaveCSS('animation-name','none');await expect(scan).toHaveCSS('opacity','0');await expect(engine.locator('.engine-live-static')).toHaveCSS('opacity','1');await expect(page.locator('.hero-cloud-canvas')).toBeHidden();await expect(page.locator('.hero-cloud-canvas')).toHaveAttribute('data-cloud-state','fallback');await expect(engine.locator('.engine-layer-edge').first()).toHaveCSS('animation-name','none');
 await expect(engine.locator('.engine-output')).toContainText('"USD"');await expect(engine.locator('.engine-output')).toContainText('"1250.00"');
 await engine.getByRole('link',{name:'Explore the extraction sample'}).click();await expect(page).toHaveURL('/playground');
 await page.locator('#playground').getByRole('button',{name:/Currency/}).click();await expect(page.locator('#playground').getByRole('img',{name:/highlighted Currency/})).toBeVisible();await page.goBack();await expect(engine).toBeVisible();
 await page.emulateMedia({reducedMotion:'no-preference'});await preference.click();await expect(preference).toHaveAttribute('aria-pressed','true');await engine.scrollIntoViewIfNeeded();await expect(engine).toHaveAttribute('data-motion','static');await expect(page.locator('.hero-cloud-canvas')).toHaveAttribute('data-cloud-state','fallback');await expect(scan).toHaveCSS('animation-name','none');
 await preference.click();await engine.scrollIntoViewIfNeeded();await expect(engine).toHaveAttribute('data-motion','running');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('H3D no observer support uses static diagram without network or WebGL',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'IntersectionObserver',{configurable:true,value:undefined})});
 await page.goto('/');const engine=page.locator('.hero-engine');await expect(engine).toHaveAttribute('data-motion','static');await expect(engine.locator('.engine-output')).toContainText('"INV-001"');await expect(engine.locator('.engine-scan')).toHaveCSS('animation-name','none');
 await expect(page.locator('.hero-cloud-canvas')).toHaveAttribute('data-cloud-state','fallback');await page.goto('/pricing');await expect(page.locator('.hero-engine,.hero-cloud-layer')).toHaveCount(0);
});
for(const width of [320,375,390,768,1024,1440,1920]){
 test('split H3D hero responsive composition at '+width+'px',async({page},info)=>{
  await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  const hero=page.locator('[data-section="L02"]'),copy=hero.locator('.hero-copy'),engine=hero.locator('.hero-engine');
  await expect(copy.getByRole('heading',{level:1})).toBeVisible();await expect(engine).toBeVisible();
  const left=await copy.boundingBox(),right=await engine.boundingBox();expect(left&&right).toBeTruthy();
  if(width>=1024){expect(right!.x).toBeGreaterThanOrEqual(left!.x+left!.width);expect(Math.abs((left!.y+left!.height/2)-(right!.y+right!.height/2))).toBeLessThan(3);await expect(copy).toHaveCSS('text-align','left');expect(right!.width).toBeGreaterThan(left!.width)}
  else{expect(right!.y).toBeGreaterThanOrEqual(left!.y+left!.height);await expect(copy).toHaveCSS('text-align','center')}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await expect(engine.locator('.engine-scene')).toHaveCSS('overflow','hidden');await expect(engine.locator('.engine-timeline>div')).toHaveCount(5);await expect(engine).toContainText('No live processing');
  if([390,1024,1440,1920].includes(width))await hero.screenshot({path:info.outputPath('split-h3d-'+width+'.png')});
 });
}
test('landing positions document intelligence broadly without expanding supported coverage',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 const hero=page.locator('[data-section="L02"]');
 await expect(hero.getByRole('heading',{level:1})).toHaveText('Turn complex documents into reliable data.');
 await expect(hero.locator('.hero-copy>p')).toContainText('planned workflow automation');
 await expect(hero.locator('.hero-engine')).toContainText('No live processing or measured runtime.');
 const coverage=page.locator('#document-types');await expect(coverage).toContainText('The current backend MVP covers invoices, supplier statements and bank statements.');await expect(coverage).toContainText('Additional document types are planned.');await expect(coverage).toContainText('Planned expansion');
 await expect(page.locator('#features').getByRole('heading',{name:'Document intelligence capabilities'})).toBeVisible();
 await expect(page.locator('#finance')).toContainText('Industry solution · Finance');
 await expect(page.locator('meta[name="description"]')).toHaveAttribute('content',/evidence-first document intelligence platform/);await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
});

for(const width of [390,1440]){
 test('document coverage has five local decorative icons at '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  const coverage=page.locator('#document-types');await expect(coverage.locator('.coverage-icon')).toHaveCount(5);
  for(const [name,heading] of [['receipt-text','Invoices'],['clipboard-list','Supplier statements'],['landmark','Bank statements']]){
   const card=coverage.locator('article').filter({has:page.getByRole('heading',{name:heading,exact:true})});await expect(card.locator('svg[data-coverage-icon="'+name+'"]')).toBeVisible();
  }
  for(const icon of await coverage.locator('.coverage-icon').all())await expect(icon).toHaveAttribute('aria-hidden','true');
  await expect(coverage.locator('svg[data-coverage-icon="files"]')).toBeVisible();await expect(coverage.locator('svg[data-coverage-icon="file-plus-2"]')).toBeVisible();
  await expect(coverage).toContainText('Additional document types are planned.');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await coverage.screenshot({path:info.outputPath('coverage-icons-'+width+'.png')});
 });
}

test('H3D hero restores decorative clouds with independent static fallback',async({page},info)=>{
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;Object.defineProperty(HTMLCanvasElement.prototype,'getContext',{configurable:true,value:function(this:HTMLCanvasElement,type:string,...args:unknown[]){return type==='webgl'?null:Reflect.apply(original,this,[type,...args])}})});
 await page.setViewportSize({width:1440,height:900});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');
 const hero=page.locator('[data-section="L02"]'),engine=hero.locator('.hero-engine'),cloud=hero.locator('.hero-cloud-canvas');
 await expect(page.locator('.hero-cloud-layer')).toHaveCount(1);await expect(cloud).toHaveAttribute('data-cloud-state','fallback');
 await expect(hero.locator('.hero-cloud-layer')).toHaveCSS('pointer-events','none');await expect(hero.locator('.hero-product-layout')).toHaveCSS('z-index','1');
 await engine.scrollIntoViewIfNeeded();await expect(engine).toHaveAttribute('data-motion','running');await expect(engine.locator('.engine-scan')).toHaveCSS('animation-duration','6s');
 await hero.screenshot({path:info.outputPath('hero-cloud-engine-fallback.png')});
 await hero.getByRole('link',{name:'Try a sample',exact:true}).click();await expect(page).toHaveURL('/playground');
 await page.goto('/pricing');await expect(page.locator('.hero-cloud-layer')).toHaveCount(0);
});

test('homepage no longer includes old interactive playground; sample links remain working',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 await expect(page.locator('#playground,[data-section="L03"],.playground')).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'See the document behind every value.'})).toHaveCount(0);
 await expect(page.locator('[data-section="L02"] + [data-section="L04"]')).toHaveCount(1);
 await expect(page.locator('.hero-engine')).toBeVisible();await expect(page.locator('.hero-cloud-layer')).toHaveCount(1);
 await expect(page.locator('a[href="#playground"],a[href="/#playground"]')).toHaveCount(0);
 await page.locator('[data-section="L02"]').getByRole('link',{name:'Try a sample',exact:true}).click();
 await expect(page).toHaveURL('/playground');await expect(page.getByRole('heading',{level:1})).toHaveText('Extraction sample');await expect(page.locator('#playground')).toBeVisible();
 await expect(page.locator('.hero-engine,.hero-cloud-layer')).toHaveCount(0);await expect(page.locator('input[type=file],form')).toHaveCount(0);
});
