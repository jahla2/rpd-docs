import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {summarizeDashboard} from '../src/demo/dashboard';
for(const width of [320,375,390,768,1024,1440]){
 test('dashboard overview at '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});await page.goto('/app');
  const d=summarizeDashboard('demo-finance',7);
  await expect(page.getByRole('heading',{level:1})).toHaveText('Overview');
  await expect(page.locator('[data-metric="Documents"]')).toHaveText(String(d.total));
  await expect(page.locator('[data-metric="Completed"]')).toHaveText(String(d.counts.completed));
  await expect(page.getByRole('table',{name:'Recent synthetic documents'}).locator('tbody tr')).toHaveCount(5);
  await expect(page.getByText('Illustrative data only',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width===390||width===1440){await page.screenshot({path:info.outputPath('dashboard-overview.png'),fullPage:true});expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()).violations).toEqual([])}
 });
}
test('date range, workspace isolation and accessible chart alternative',async({page})=>{
 await page.goto('/app');await page.getByLabel('Sample date range').selectOption('30');
 let data=summarizeDashboard('demo-finance',30);await expect(page.locator('[data-metric="Documents"]')).toHaveText(String(data.total));
 const summary=page.locator('.dashboard-chart-data summary');await summary.focus();await page.keyboard.press('Enter');
 await expect(page.getByRole('table',{name:'Daily sample document counts'}).locator('tbody tr')).toHaveCount(30);
 await page.getByLabel('Workspace',{exact:true}).selectOption('demo-operations');data=summarizeDashboard('demo-operations',30);
 await expect(page.locator('[data-metric="Documents"]')).toHaveText(String(data.total));
 await expect(page.getByRole('table',{name:'Recent synthetic documents'})).toContainText('OPS-');await expect(page.getByRole('table',{name:'Recent synthetic documents'})).not.toContainText('FIN-');
 await page.reload();await expect(page.getByLabel('Sample date range')).toHaveValue('7');await expect(page.getByLabel('Workspace',{exact:true})).toHaveValue('demo-finance');
});
test('dashboard preview states, recovery and quick action without API writes',async({page})=>{
 const writes:string[]=[];page.on('request',r=>{if(r.url().includes('/api/v1/')||['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});await page.goto('/app');
 const select=page.getByLabel('Preview state');
 for(const [state,text] of [['loading','Loading sample dashboard'],['empty','No sample documents'],['error','Sample dashboard unavailable'],['permission','Sample access restricted'],['offline','Sample offline state']]){
  await select.selectOption(state);await expect(page.getByText(text,{exact:true})).toBeVisible();await expect(page.locator('.dashboard-kpis')).toHaveCount(0);
  await page.getByRole('button',{name:'Restore sample activity'}).click();await expect(page.locator('.dashboard-kpis')).toBeVisible();
 }
 await page.getByRole('link',{name:'Create schema preview'}).click();await expect(page).toHaveURL('/app/schemas');await expect(page.getByRole('heading',{name:'Schema tree'})).toBeVisible();expect(writes).toEqual([]);
});

for(const width of [390,1440]){
 test('D4 dashboard metric hierarchy and numeric count alignment '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});await page.goto('/app');const metrics=page.getByRole('region',{name:'Sample document metrics'});
  await expect(metrics.locator('[data-metric]')).toHaveCount(4);await expect(metrics.getByText('Synthetic documents in selected period')).toHaveCount(0);
  const expected=summarizeDashboard('demo-finance',7);await expect(metrics.locator('[data-metric="Documents"]')).toHaveText(String(expected.total));
  expect(await metrics.locator('[data-metric="Documents"]').evaluate(el=>getComputedStyle(el).fontVariantNumeric)).toContain('tabular-nums');
  await expect(page.getByText('Illustrative data only',{exact:true})).toBeVisible();await expect(page.locator('.workspace-preview-notice')).toContainText('No authentication, uploads, payments or server operations.');
  await metrics.screenshot({path:info.outputPath('d4-kpis-'+width+'.png')});
  await page.locator('.dashboard-chart-data summary').click();const counts=page.getByRole('table',{name:'Daily sample document counts'});
  await expect(counts.getByRole('columnheader',{name:'Documents'})).toHaveCSS('text-align','right');await expect(counts.locator('tbody td.ui-table-numeric').first()).toHaveCSS('text-align','right');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });
}

test('D5 metric skeleton and offline recovery remain local and accessible',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/app');const select=page.getByLabel('Preview state');await select.selectOption('loading');
 const loading=page.getByRole('status').filter({hasText:'Loading sample dashboard'});await expect(loading).toBeVisible();await expect(loading.locator('.ui-skeleton-metric')).toHaveCount(4);await expect(loading.locator('.ui-skeleton-metrics')).toHaveAttribute('aria-hidden','true');await expect(page.locator('[data-metric]')).toHaveCount(0);
 await loading.screenshot({path:info.outputPath('d5-dashboard-loading.png')});await select.selectOption('offline');await expect(page.locator('.dashboard-overview').getByRole('alert')).toContainText('Sample offline state');await page.getByRole('button',{name:'Restore sample activity'}).click();await expect(page.locator('[data-metric]')).toHaveCount(4);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
