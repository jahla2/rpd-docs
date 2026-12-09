import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
for(const width of [320,375,390,768,1024,1440]){
 test('schema studio layout '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/app/schemas');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Schema Studio');await expect(page.getByRole('heading',{name:'Schema tree'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
  if(width===390||width===1440){await page.screenshot({path:info.outputPath('schema-studio.png'),fullPage:true});expect((await new AxeBuilder({page}).withTags(tags).analyze()).violations).toEqual([])}
 });
}
test('nested editing, sample validation, stale test and publication',async({page},info)=>{
 const writes:string[]=[];page.on('request',r=>{if(r.url().includes('/api/v1/')||['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
 await page.goto('/app/schemas');await page.getByRole('button',{name:'Show illustrative AI draft'}).click();await page.getByRole('button',{name:'Apply sample suggestion'}).click();
 await page.getByRole('button',{name:'Test sample set'}).click();await expect(page.getByText('Sample test passed.',{exact:true})).toBeVisible();await expect(page.getByLabel(/Sample output/).first()).toContainText('"optional_note": null');
 await page.getByRole('button',{name:'optional_note · string',exact:true}).click();await page.getByRole('checkbox',{name:'Business required'}).check();await expect(page.getByText('Test is stale; rerun after editing.')).toBeVisible();
 await page.getByRole('button',{name:'Test sample set'}).click();await expect(page.getByText('Sample test has errors.')).toBeVisible();await page.getByRole('checkbox',{name:'Business required'}).uncheck();await page.getByRole('button',{name:'Test sample set'}).click();
 await page.getByRole('button',{name:'Publish preview'}).click();const dialog=page.getByRole('dialog',{name:'Confirm local schema version'});await expect(dialog.getByRole('button',{name:'Publish local version'})).toBeDisabled();
 await dialog.getByRole('checkbox',{name:'Confirm local preview publication'}).check();await dialog.getByRole('button',{name:'Publish local version'}).click();await expect(dialog.getByRole('status')).toContainText('Local schema version 1 published');await page.keyboard.press('Escape');
 await page.getByRole('tab',{name:'Versions',exact:true}).click();await expect(page.getByText('Local version 1',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'line_items · array · Required'}).click();await page.getByRole('button',{name:'Add child field'}).click();await page.getByLabel('Field key').fill('new_note');
 await page.getByRole('tab',{name:'Differences'}).click();await expect(page.getByText('Added new_note',{exact:true})).toBeVisible();
 await page.screenshot({path:info.outputPath('schema-diff.png'),fullPage:true});expect(writes).toEqual([]);
 await page.reload();await page.getByRole('tab',{name:'Versions',exact:true}).click();await expect(page.getByText('No locally published versions.')).toBeVisible();
});
test('manual template, keyboard tabs, workspace isolation and recovery',async({page})=>{
 await page.goto('/app/schemas');await page.getByLabel('Sample template').selectOption('packing-v1');await page.getByRole('button',{name:'Start manual draft'}).click();await expect(page.getByLabel('Schema name')).toHaveValue('Packing list sample schema');
 await page.getByRole('tab',{name:'Samples',exact:true}).focus();await page.keyboard.press('ArrowRight');await expect(page.getByRole('tab',{name:'Draft JSON'})).toBeFocused();
 await page.getByLabel('Workspace',{exact:true}).selectOption('demo-operations');await expect(page.getByLabel('Sample template')).toHaveValue('invoice-v1');
 for(const state of ['loading','empty','error','permission','offline']){await page.getByLabel('Studio state').selectOption(state);await expect(page.getByRole('heading',{name:'Schema tree'})).toHaveCount(0);await page.getByRole('button',{name:'Restore draft editor'}).click();await expect(page.getByRole('heading',{name:'Schema tree'})).toBeVisible()}
});
