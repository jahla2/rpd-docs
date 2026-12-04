import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {articles} from '../src/features/marketing/resources/articles';
const pages=[['/blog','Blog'],['/changelog','Changelog'],['/status','Service status'],['/privacy','Privacy policy'],['/terms','Terms and conditions'],...articles.map(a=>['/blog/'+a.slug,a.title])] as const;
for(const width of [320,375,390,768,1024,1440]){
 for(const [path,title] of pages){
  test('public resource '+path+' at '+width,async({page},info)=>{
   await page.setViewportSize({width,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
   const response=await page.goto(path);expect(response?.status()).toBe(200);
   await expect(page.getByRole('heading',{level:1})).toHaveText(title);
   await expect(page.getByRole('heading',{name:'Interface in development'})).toHaveCount(0);
   await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
   if(width===390||width===1440){await page.screenshot({path:info.outputPath('page.png'),fullPage:true});expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([])}
  });
 }
}
test('blog filters, empty state, article navigation and unknown article',async({page})=>{
 await page.goto('/blog');const filter=page.getByLabel('Filter by topic');await filter.selectOption('Release announcements');
 await expect(page.getByRole('heading',{name:'No articles in this topic'})).toBeVisible();await page.getByRole('button',{name:'Show all topics'}).click();await expect(page.locator('#blog-articles article')).toHaveCount(3);
 await filter.selectOption('Evaluation');await expect(page.locator('#blog-articles article')).toHaveCount(1);await page.locator('#blog-articles article a').click();await expect(page).toHaveURL('/blog/measure-document-quality');await page.reload();
 await expect(page.getByRole('heading',{name:'How to evaluate document extraction quality'})).toBeVisible();await page.getByRole('link',{name:'Back to blog'}).click();await expect(page).toHaveURL('/blog');
 const response=await page.goto('/blog/missing');expect(response?.status()).toBe(404);
});
test('status, changelog and legal preview disclose real limitations',async({page})=>{
 await page.goto('/status');await expect(page.locator('#service-overview article').getByText('Not monitored',{exact:true})).toHaveCount(6);await expect(page.locator('#incident-history')).toContainText('does not mean there have been zero incidents');
 await page.goto('/changelog');await expect(page.locator('#change-history article')).toHaveCount(4);await expect(page.locator('#change-history a').first()).toHaveAttribute('href',/github\.com\/jahla2\/rpd-docs\/commit\/[a-f0-9]{40}$/);
 for(const path of ['/privacy','/terms']){await page.goto(path);await expect(page.locator('#legal-draft')).toContainText('Not approved for publication');await page.locator('nav[aria-label="Draft contents"] a').first().click();await expect(page).toHaveURL(/#legal-topic-1$/);await expect(page.locator('#legal-review')).toContainText('No effective date');}
});
test('all account preview states are local and cannot collect credentials',async({page})=>{
 const writes:string[]=[];page.on('request',r=>{if(['POST','PUT','PATCH','DELETE'].includes(r.method())||r.url().includes('/api/v1/'))writes.push(r.url())});
 for(const path of ['/login','/signup','/forgot-password']){
  await page.goto(path);const select=page.getByLabel('Sample scenario');const run=page.getByRole('button',{name:'Run local preview'});await expect(page.locator('input:not([readonly]),input[type=password],form')).toHaveCount(0);
  await select.selectOption('invalid');await expect(run).toBeDisabled();await expect(page.getByLabel('Sample email')).toHaveAttribute('aria-invalid','true');
  await select.selectOption('loading');await expect(page.getByRole('button',{name:'Simulating loading…'})).toBeDisabled();
  await page.getByRole('button',{name:'Reset sample'}).click();await expect(run).toBeEnabled();await run.click();
  await expect(page.getByText('Local preview complete. No account, session or email was created.')).toBeVisible();
  await page.reload();await expect(page.getByText('Local preview complete. No account, session or email was created.')).toHaveCount(0);
 }
 expect(writes).toEqual([]);
});
