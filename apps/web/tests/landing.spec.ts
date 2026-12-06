import { test,expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { previewRoutes } from '../src/features/marketing/navigation';
for(const width of [320,375,390,768,1024,1440]){
 test('L01–L16 at '+width+'px',async({page},info)=>{await page.setViewportSize({width,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await expect(page.locator('[data-section]')).toHaveCount(16);for(let i=1;i<=16;i++){const id='L'+String(i).padStart(2,'0');const section=page.locator('[data-section="'+id+'"]');await section.scrollIntoViewIfNeeded();await expect(section).toBeVisible();expect(await page.locator('.skip-link').evaluate(el=>getComputedStyle(el).clipPath)).not.toBe('none');expect(await section.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=window.innerWidth+1})).toBe(true);if(width===390||width===1440)await section.screenshot({path:info.outputPath(id+'.png')});}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);if(width===390||width===1440){await page.screenshot({path:info.outputPath('landing.png'),fullPage:true});const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(results.violations).toEqual([])}});
}
test('sample switch, evidence, JSON, FAQ and keyboard',async({page})=>{await page.goto('/');await page.locator('#playground').getByRole('combobox',{name:/Sample document/}).selectOption('statement');await page.getByRole('button',{name:/Closing balance/}).click();await expect(page.getByRole('img',{name:/highlighted Closing balance/})).toBeVisible();await page.getByRole('button',{name:'JSON',exact:true}).click();await expect(page.locator('#playground pre')).toContainText('513.35');await page.getByRole('button',{name:'Fields',exact:true}).click();await expect(page.getByRole('button',{name:/Closing balance/})).toHaveAttribute('aria-pressed','true');const faq=page.locator('#faq summary').first();await faq.focus();await page.keyboard.press('Enter');await expect(page.locator('#faq details').first()).toHaveAttribute('open','');});
test('mobile drawer focus, escape and navigation',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');const menu=page.getByRole('button',{name:/Menu/});await menu.click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();await expect(menu).toBeFocused();await menu.click();await page.getByRole('dialog').getByRole('link',{name:'Pricing',exact:true}).click();await expect(page).toHaveURL(/pricing/);await expect(page.getByRole('heading',{name:'Pricing'})).toBeVisible()});
test('desktop navigation and all preview routes',async({page,request})=>{await page.setViewportSize({width:1440,height:900});await page.goto('/');await page.getByRole('button',{name:'Product',exact:true}).click();await expect(page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:/Extraction/})).toBeVisible();await page.keyboard.press('Escape');for(const route of Object.keys(previewRoutes)){const response=await request.get(route);expect(response.status(),route).toBe(200)}const response=await request.get('/app');expect(response.status()).toBe(404)});
test('copy sample JSON with permitted clipboard',async({page,context})=>{await context.grantPermissions(['clipboard-read','clipboard-write']);await page.goto('/');await page.getByRole('button',{name:'Copy JSON',exact:true}).click();await expect(page.locator('#playground [role=status]')).toHaveText('Sample JSON copied.');expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('INV-001')});
test('landscape and 200 percent equivalent reflow',async({page})=>{for(const [width,height] of [[844,390],[720,450]]){await page.setViewportSize({width,height});await page.goto('/');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}});


test('mobile get started closes drawer and opens registration',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('button',{name:/Menu/}).click();await page.getByRole('dialog').getByRole('link',{name:'Get started'}).click();await expect(page.getByRole('dialog')).not.toBeVisible();await expect(page).toHaveURL('/signup')});

for(const width of [390,1440]){
 test('skip link is hidden until keyboard focus and transfers focus at '+width,async({page})=>{await page.setViewportSize({width,height:844});await page.goto('/');const skip=page.locator('.skip-link');expect(await skip.evaluate(el=>getComputedStyle(el).clipPath)).not.toBe('none');await page.keyboard.press('Tab');await expect(skip).toBeFocused();expect(await skip.evaluate(el=>getComputedStyle(el).clipPath)).toBe('none');await page.keyboard.press('Enter');await expect(page.locator('#main')).toBeFocused();expect(await skip.evaluate(el=>getComputedStyle(el).clipPath)).not.toBe('none');await expect(page).toHaveURL(/#main$/);});
}
test('mobile dialog closes when resizing to desktop',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('button',{name:/Menu/}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.setViewportSize({width:1440,height:900});await expect(page.getByRole('dialog')).not.toBeVisible();await expect(page.getByRole('navigation',{name:'Main navigation'})).toBeVisible()});
test('not found route gives recoverable navigation',async({page})=>{const response=await page.goto('/unknown-preview-route');expect(response?.status()).toBe(404);await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();await page.getByRole('link',{name:'Return to home'}).click();await expect(page.getByRole('heading',{level:1})).toHaveText('Turn complex documents into reliable data.');});
test('clipboard failure remains local and recoverable',async({page})=>{await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('Denied'))}})});await page.goto('/');await page.getByRole('button',{name:'Copy JSON',exact:true}).click();await expect(page.locator('#playground [role=status]')).toContainText('Copy unavailable');await expect(page.locator('#playground pre')).toContainText('INV-001');});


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
  await expect(final.locator('svg[data-icon="arrowRight"]')).toHaveAttribute('aria-hidden','true');await final.click();await expect(page).toHaveURL(/#playground$/);
 });
}

for(const width of [320,390,768,1440]){
 test('D2 interactive product-first hero at '+width+'px',async({page},info)=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width,height:900});const requests:string[]=[];page.on('request',r=>requests.push(r.url()));await page.goto('/');
  const hero=page.locator('[data-section="L02"]');const preview=hero.getByRole('region',{name:'Interactive invoice preview'});
  await expect(hero.getByRole('heading',{level:1})).toHaveText('Turn complex documents into reliable data.');
  await expect(preview).toBeVisible();await expect(preview).toContainText('Fictional sample · No live processing');
  await expect(hero.locator('.fake-lines')).toHaveCount(0);await expect(preview.getByRole('img',{name:'Synthetic Invoice with highlighted Total'})).toBeVisible();
  const invoice=preview.getByRole('button',{name:/Invoice number\s*INV-001\s*Page 1/});
  await invoice.focus();await page.keyboard.press('Enter');await expect(invoice).toHaveAttribute('aria-pressed','true');await expect(invoice).toBeFocused();
  await expect(preview.getByRole('img',{name:'Synthetic Invoice with highlighted Invoice number'})).toBeVisible();await expect(preview.getByRole('status')).toContainText('Invoice number');
  const sample=page.locator('#playground');await expect(sample.getByRole('img',{name:'Synthetic Invoice with highlighted Supplier'})).toBeVisible();
  const primary=hero.getByRole('link',{name:'Try a sample',exact:true});const secondary=hero.getByRole('link',{name:'Explore the API',exact:true});
  await expect(primary).toHaveClass(/button-primary/);await expect(secondary).not.toHaveClass(/button-primary/);await expect(secondary).toHaveAttribute('href','#developers');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const grid=preview.locator('.hero-product-grid');expect(await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(width>=768?2:1);
  if(width===390||width===1440){await hero.screenshot({path:info.outputPath('d2-hero-'+width+'.png')});await preview.screenshot({path:info.outputPath('d2-product-preview-'+width+'.png')});}
  await primary.focus();await page.keyboard.press('Enter');await expect(page).toHaveURL(/#playground$/);await expect(sample.getByLabel('Sample document')).toBeVisible();
  await sample.getByLabel('Sample document').selectOption('statement');await sample.getByRole('button',{name:/Closing balance/}).click();
  await expect(sample.getByRole('img',{name:/highlighted Closing balance/})).toBeVisible();await expect(invoice).toHaveAttribute('aria-pressed','true');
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
 await page.goto('/');const playground=page.locator('#playground');const copy=playground.getByRole('button',{name:'Copy JSON',exact:true});await copy.click();const pending=playground.getByRole('button',{name:'Copying…',exact:true});await expect(pending).toBeDisabled();await expect(pending).toHaveAttribute('aria-busy','true');
 await pending.evaluate(el=>(el as HTMLButtonElement).click());
 const count=()=>page.evaluate(()=> (window as unknown as {__copyProbe:{count:()=>number}}).__copyProbe.count());expect(await count()).toBe(1);
 await playground.getByLabel('Sample document').selectOption('statement');await page.evaluate(()=> (window as unknown as {__copyProbe:{resolve:()=>void}}).__copyProbe.resolve());await expect(copy).toBeEnabled();await expect(playground.locator('[role=status]')).toHaveText('');
 await copy.click();await expect(pending).toBeDisabled();expect(await count()).toBe(2);await page.evaluate(()=> (window as unknown as {__copyProbe:{resolve:()=>void}}).__copyProbe.resolve());await expect(playground.locator('[role=status]')).toHaveText('Sample JSON copied.');await expect(copy).toBeEnabled();
});

test('hero animation loops without playback buttons and supports manual selection',async({page},info)=>{
 await page.setViewportSize({width:1440,height:1000});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');
 const preview=page.getByRole('region',{name:'Interactive invoice preview'});
 await preview.scrollIntoViewIfNeeded();
 await expect(preview).toHaveAttribute('data-demo-mode','playing');
 await expect(preview.getByRole('img',{name:'Synthetic Invoice with highlighted Invoice number'})).toBeVisible();
 await expect(preview.locator('.hero-scan-line')).toHaveCount(1);
 await expect(preview.getByText('Page 1 of 1',{exact:true})).toHaveCount(0);await expect(preview.getByText('Replay demo',{exact:true})).toHaveCount(0);
 await expect(page.locator('[data-section="L02"]').getByRole('button',{name:/pause|resume|replay|play animation/i})).toHaveCount(0);
 await expect(preview.getByRole('img',{name:'Synthetic Invoice with highlighted Currency'})).toBeVisible({timeout:6000});
 await expect(preview.getByRole('img',{name:'Synthetic Invoice with highlighted Total'})).toBeVisible({timeout:6000});
 await expect(preview.getByRole('img',{name:'Synthetic Invoice with highlighted Invoice number'})).toBeVisible({timeout:6000});
 await expect(preview).toHaveAttribute('data-demo-mode','playing');
 await preview.screenshot({path:info.outputPath('hero-walkthrough-loop.png')});
 await preview.getByRole('button',{name:/Invoice number.*INV-001/}).click();
 await expect(preview).toHaveAttribute('data-demo-mode','manual');await expect(preview.getByRole('status')).toContainText('Invoice number');
 await page.locator('[data-section="L02"]').getByRole('link',{name:'Try a sample',exact:true}).focus();
 await expect(preview).toHaveAttribute('data-demo-mode','playing');
});
test('hero animation reduced motion and mobile manual interaction',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 const preview=page.getByRole('region',{name:'Interactive invoice preview'});await preview.scrollIntoViewIfNeeded();
 await expect(preview).toHaveAttribute('data-demo-mode','paused');await expect(preview.locator('.hero-scan-line')).toHaveCount(0);
 await expect(preview.getByRole('img',{name:'Synthetic Invoice with highlighted Total'})).toBeVisible();
 const currency=preview.getByRole('button',{name:/Currency.*USD/});await currency.focus();await page.keyboard.press('Enter');
 await expect(currency).toHaveAttribute('aria-pressed','true');await expect(currency).toBeFocused();await expect(preview.getByRole('status')).toContainText('Currency');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('hero cloud background is isolated and has a WebGL fallback',async({page},info)=>{
 await page.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext;
  Object.defineProperty(HTMLCanvasElement.prototype,'getContext',{configurable:true,value:function(this:HTMLCanvasElement,type:string,...args:unknown[]){return type==='webgl'?null:Reflect.apply(original,this,[type,...args])}});
 });
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const hero=page.locator('[data-section="L02"]'),cloud=hero.locator('.hero-cloud-canvas');
 await expect(cloud).toHaveCount(1);await expect(page.locator('.hero-cloud-canvas')).toHaveCount(1);
 await expect(cloud).toHaveAttribute('aria-hidden','true');await expect(cloud).toHaveAttribute('data-cloud-state','fallback');
 await expect(hero.getByRole('button',{name:'Pause cloud background'})).toHaveCount(0);
 await expect(hero.getByRole('heading',{level:1})).toBeVisible();await expect(hero.getByRole('region',{name:'Interactive invoice preview'})).toBeVisible();
 expect(await hero.evaluate(el=>getComputedStyle(el).backgroundImage)).toContain('linear-gradient');
 await hero.screenshot({path:info.outputPath('hero-cloud-fallback.png')});
 await hero.getByRole('link',{name:'Try a sample',exact:true}).click();await expect(page).toHaveURL(/#playground$/);
 await page.goto('/pricing');await expect(page.locator('.hero-cloud-layer')).toHaveCount(0);
});
test('hero cloud respects reduced motion and retains foreground controls',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});await page.goto('/');
 const hero=page.locator('[data-section="L02"]');await expect(hero.locator('.hero-cloud-canvas')).toBeHidden();await expect(hero.locator('.hero-cloud-canvas')).toHaveAttribute('data-cloud-state','fallback');
 await expect(hero.getByRole('button',{name:'Pause cloud background'})).toHaveCount(0);
 const field=hero.getByRole('button',{name:/Currency.*USD/});await field.click();await expect(field).toHaveAttribute('aria-pressed','true');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [320,375,390,768,1024,1440,1920]){
 test('split hero responsive composition at '+width+'px',async({page},info)=>{
  await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  const hero=page.locator('[data-section="L02"]'),copy=hero.locator('.hero-copy'),preview=hero.getByRole('region',{name:'Interactive invoice preview'});
  await expect(copy.getByRole('heading',{level:1})).toBeVisible();await expect(preview).toBeVisible();
  const left=await copy.boundingBox(),right=await preview.boundingBox();expect(left&&right).toBeTruthy();
  if(width>=1024){expect(right!.x).toBeGreaterThanOrEqual(left!.x+left!.width);expect(Math.abs((left!.y+left!.height/2)-(right!.y+right!.height/2))).toBeLessThan(3);await expect(copy).toHaveCSS('text-align','left');expect(right!.width).toBeGreaterThan(left!.width)}
  else{expect(right!.y).toBeGreaterThanOrEqual(left!.y+left!.height);await expect(copy).toHaveCSS('text-align','center')}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await expect(hero.locator('.hero-cloud-layer')).toHaveCount(1);
  await expect(preview.getByText('Fictional sample · No live processing',{exact:true})).toBeVisible();
  const currency=preview.getByRole('button',{name:/Currency.*USD/});await currency.focus();await page.keyboard.press('Enter');await expect(currency).toHaveAttribute('aria-pressed','true');
  if([390,1024,1440,1920].includes(width))await hero.screenshot({path:info.outputPath('split-hero-'+width+'.png')});
 });
}

test('landing positions document intelligence broadly without expanding supported coverage',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 const hero=page.locator('[data-section="L02"]');
 await expect(hero.getByRole('heading',{level:1})).toHaveText('Turn complex documents into reliable data.');
 await expect(hero.locator('.hero-copy>p')).toContainText('planned workflow automation');
 await expect(hero.getByRole('region',{name:'Interactive invoice preview'})).toContainText('Fictional sample · No live processing');
 const coverage=page.locator('#document-types');await expect(coverage).toContainText('The current backend MVP covers invoices, supplier statements and bank statements.');await expect(coverage).toContainText('Additional document types are planned.');await expect(coverage).toContainText('Planned expansion');
 await expect(page.locator('#features').getByRole('heading',{name:'Document intelligence capabilities'})).toBeVisible();
 await expect(page.locator('#finance')).toContainText('Industry solution · Finance');
 await expect(page.locator('meta[name="description"]')).toHaveAttribute('content',/evidence-first document intelligence platform/);
 await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
});

test('footer motion preference controls both hero loops without visible playback buttons',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');
 const hero=page.locator('[data-section="L02"]'),preview=hero.getByRole('region',{name:'Interactive invoice preview'}),preference=page.locator('footer').getByRole('button',{name:'Reduce motion',exact:true});
 await preview.scrollIntoViewIfNeeded();await expect(preview).toHaveAttribute('data-demo-mode','playing');
 await expect(hero.getByRole('button',{name:/pause|resume|replay|play animation/i})).toHaveCount(0);
 await preference.click();await expect(preference).toHaveAttribute('aria-pressed','true');await preview.scrollIntoViewIfNeeded();
 await expect(preview).toHaveAttribute('data-demo-mode','paused');await expect(preview.locator('.hero-scan-line')).toHaveCount(0);await expect(hero.locator('.hero-cloud-canvas')).toHaveAttribute('data-cloud-state','fallback');
 await preference.click();await expect(preference).toHaveAttribute('aria-pressed','false');await preview.scrollIntoViewIfNeeded();await expect(preview).toHaveAttribute('data-demo-mode','playing');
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

test('landing scroll reveals individual cards once without moving hero or navigation',async({page},info)=>{
 await page.setViewportSize({width:1440,height:900});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');
 const coverage=page.locator('#document-types'),cards=coverage.locator('.coverage-documents article');
 await expect(cards).toHaveCount(3);
 await expect(cards.first()).not.toHaveAttribute('data-scroll-revealed','true');
 await cards.first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 await expect(cards.first()).toHaveAttribute('data-scroll-revealed','true');
 await expect(cards.last()).toHaveAttribute('data-scroll-revealed','true');
 await expect.poll(()=>cards.first().evaluate(el=>el.getAnimations().length)).toBe(0);
 await expect(cards.first()).toHaveCSS('opacity','1');
 await coverage.screenshot({path:info.outputPath('scroll-reveal-coverage.png')});
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await cards.first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 await expect.poll(()=>cards.first().evaluate(el=>el.getAnimations().length)).toBe(0);
 await expect(page.locator('[data-section="L02"] [data-scroll-revealed],header [data-scroll-revealed]')).toHaveCount(0);
});
test('scroll reveal respects system and footer motion preferences',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 const card=page.locator('#document-types .coverage-documents article').first();
 await card.scrollIntoViewIfNeeded();await expect(card).not.toHaveAttribute('data-scroll-revealed','true');await expect(card).toHaveCSS('opacity','1');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.locator('footer').getByRole('button',{name:'Reduce motion',exact:true}).click();
 const feature=page.locator('#features article').first();await feature.scrollIntoViewIfNeeded();
 await expect(feature).not.toHaveAttribute('data-scroll-revealed','true');await expect(feature).toHaveCSS('opacity','1');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
