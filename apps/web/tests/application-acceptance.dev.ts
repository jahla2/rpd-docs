import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {workspaceDestinations} from '../src/features/workspace/navigation';
import {dashboardFixtures} from '../src/demo/dashboard';
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
const sample=dashboardFixtures['demo-finance'].find(d=>d.pages>1&&d.status==='completed')!;
const screens=[...workspaceDestinations.filter(d=>d.path.startsWith('/app')).map(d=>({path:d.path,label:d.label})),{path:'/app/documents/'+sample.id,label:'Document Studio'}];
const cardNames:Record<string,string>={'/app':'Document volume','/app/documents':'Document library','/app/extractions':'Run history','/app/schemas':'Schema tree','/app/classes':'Document classes','/app/split-merge':'Page thumbnails','/app/workflows':'Workflow step editor','/app/reviews':'Review queue','/app/datasets':'Dataset import preview','/app/reconciliation':'Reconciliation run preview','/app/exports':'Export profile preview','/app/api-keys':'API key inventory','/app/webhooks':'Webhook endpoints','/app/jobs':'Activity and job history','/app/billing':'Usage and quota preview','/app/members':'Workspace members','/app/settings':'Workspace configuration'};
for(const [width,height] of [[720,450],[844,390]]){
 for(const screen of screens)test('application acceptance '+screen.label+' '+width+'x'+height,async({page},info)=>{
  const errors:string[]=[],writes:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('request',r=>{if(r.url().includes('/api/v1/')||r.url().includes('.invalid')||['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
  await page.setViewportSize({width,height});
  expect((await page.goto(screen.path))?.status()).toBe(200);
  const main=page.locator('main#main');
  await expect(main.getByRole('heading',{level:1})).toHaveText(screen.label);
  await expect(main.locator('.workspace-preview-notice')).toContainText('Synthetic activity and navigation only');
  await expect(main.getByRole('heading',{name:'Module UI planned'})).toHaveCount(0);
  if(cardNames[screen.path])await expect(main.getByRole('heading',{name:cardNames[screen.path],exact:true})).toBeVisible();
  else await expect(main.getByRole('region',{name:'Synthetic source viewer'})).toBeVisible();
  await expect(main.locator('input[type=file],input[type=password],input[type=email]')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
  for(const region of await main.locator('.ui-table-scroll:visible').all()){
   await expect(region).toHaveAccessibleDescription(/Scroll horizontally/);
   expect(await region.evaluate(el=>el.getBoundingClientRect().right<=innerWidth+1)).toBe(true);
  }
  const result=await new AxeBuilder({page}).withTags(tags).analyze();expect(result.violations).toEqual([]);
  const menu=page.getByRole('button',{name:'Menu',exact:true});await menu.focus();await page.keyboard.press('Enter');
  const drawer=page.getByRole('dialog',{name:'Workspace menu'});await expect(drawer.getByRole('button',{name:'Close menu'})).toBeFocused();
  await page.keyboard.press('Escape');await expect(drawer).not.toBeVisible();await expect(menu).toBeFocused();
  await page.screenshot({path:info.outputPath('application-acceptance.png'),fullPage:true});
  expect(errors).toEqual([]);expect(writes).toEqual([]);
 });
}
test('workspace switch across document, developer and management modules resets local state',async({page})=>{
 const writes:string[]=[];page.on('request',r=>{if(r.url().includes('/api/v1/')||r.url().includes('.invalid')||['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
 await page.setViewportSize({width:1440,height:900});await page.goto('/app');
 const nav=page.getByRole('navigation',{name:'Workspace navigation'});const workspace=page.getByLabel('Workspace',{exact:true});
 for(const [label,caption] of [['Documents','Synthetic document library'],['Extraction Runs','Synthetic extraction runs'],['Review Inbox','Synthetic review issues'],['ERP Datasets','Normalized sample records'],['API Keys','Sample key metadata'],['Webhooks','Sample webhook endpoints'],['Activity & Jobs','Synthetic job history'],['Usage & Billing','Illustrative usage ledger'],['Members & Roles','Sample workspace members']]){
  await nav.getByRole('link',{name:label,exact:true}).click();
  const table=page.getByRole('table',{name:caption,exact:true});await expect(table).toContainText('FIN-');
  await workspace.selectOption('demo-operations');await expect(table).toContainText('OPS-');await expect(table).not.toContainText('FIN-');
  await workspace.selectOption('demo-finance');await expect(table).toContainText('FIN-');await expect(table).not.toContainText('OPS-');
 }
 await nav.getByRole('link',{name:'Settings & Audit',exact:true}).click();await workspace.selectOption('demo-operations');await expect(page.getByText('Workspace: Demo Operations · Development preview')).toBeVisible();
 await page.reload();await expect(workspace).toHaveValue('demo-finance');await expect(page.getByText('Workspace: Demo Finance · Development preview')).toBeVisible();
 expect(writes).toEqual([]);
});
test('local reconciliation cannot unlock unapproved export and workflow dry run cannot mutate review queue',async({page})=>{
 const writes:string[]=[];page.on('request',r=>{if(r.url().includes('/api/v1/')||['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
 await page.goto('/app/reconciliation');await page.getByRole('button',{name:'Run sample reconciliation'}).click();await page.getByRole('button',{name:'FIN-AP-01',exact:true}).click();await page.getByLabel('Local decision reason').fill('Sample evidence match');await page.getByRole('button',{name:'Accept sample match'}).click();await page.getByRole('link',{name:'Open export preview'}).click();
 await page.getByLabel('Sample source version').selectOption('FIN-V2');await expect(page.getByRole('button',{name:'Record sample export'})).toBeDisabled();
 await page.goto('/app/reviews');const baseline=await page.getByRole('table',{name:'Synthetic review issues'}).innerText();
 await page.goto('/app/workflows');await page.getByLabel('Dry run scenario').selectOption('unknown');await page.getByRole('button',{name:'Run sample workflow'}).click();await expect(page.getByText('Blocked pending human review',{exact:true})).toBeVisible();await page.getByRole('link',{name:'Open Review Inbox'}).click();await expect(page.getByRole('table',{name:'Synthetic review issues'})).toHaveText(baseline,{useInnerText:true});
 expect(writes).toEqual([]);
});
