import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
for(const width of [320,375,390,768,1024,1440])for(const [path,title,card] of [['/app/workflows','Workflows','Workflow step editor'],['/app/reviews','Review Inbox','Review queue']]){
 test(title+' layout '+width,async({page},info)=>{await page.setViewportSize({width,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(path);await expect(page.getByRole('heading',{level:1})).toHaveText(title);await expect(page.getByRole('heading',{name:card,exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);if(width===390||width===1440){await page.screenshot({path:info.outputPath('automation.png'),fullPage:true});expect((await new AxeBuilder({page}).withTags(tags).analyze()).violations).toEqual([])}});
}
test('workflow dry runs, stale publication and local version history',async({page})=>{
 const writes:string[]=[];page.on('request',r=>{if(r.url().includes('/api/v1/')||['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});await page.goto('/app/workflows');
 await page.getByLabel('Dry run scenario').selectOption('unknown');await page.getByRole('button',{name:'Run sample workflow'}).click();await expect(page.getByText('Manual review: class or schema unresolved',{exact:true}).first()).toBeVisible();
 await page.getByLabel('Dry run scenario').selectOption('invoice');await page.getByRole('button',{name:'Run sample workflow'}).click();await expect(page.getByText('Blocked pending human review',{exact:true})).toBeVisible();
 await page.getByLabel('Include sample split step').check();await expect(page.getByText('Dry run is stale; rerun after editing.')).toBeVisible();
 await page.getByRole('button',{name:'Publish workflow preview'}).click();const dialog=page.getByRole('dialog',{name:'Confirm local workflow version'});await dialog.getByLabel('Confirm local workflow publication').check();await expect(dialog.getByRole('button',{name:'Publish local workflow'})).toBeDisabled();await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Run sample workflow'}).click();await page.getByRole('button',{name:'Publish workflow preview'}).click();await dialog.getByLabel('Confirm local workflow publication').check();await dialog.getByRole('button',{name:'Publish local workflow'}).click();await expect(dialog.getByRole('status')).toContainText('Local workflow version 1 published');await page.keyboard.press('Escape');
 await expect(page.getByText('Local workflow version 1',{exact:true})).toBeVisible();await page.getByRole('link',{name:'Open Review Inbox'}).click();await expect(page).toHaveURL('/app/reviews');expect(writes).toEqual([]);
});
test('review evidence correction, conflict, acceptance and rejection',async({page},info)=>{
 const writes:string[]=[];page.on('request',r=>{if(r.url().includes('/api/v1/')||['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});await page.setViewportSize({width:390,height:844});await page.goto('/app/reviews');
 const table=page.getByRole('table',{name:'Synthetic review issues'});await table.locator('tbody tr').first().getByRole('button').click();
 await expect(page.getByRole('button',{name:'Accept local issue'})).toBeDisabled();await page.getByRole('button',{name:'Use source evidence'}).click();await page.getByLabel('Decision reason').fill('Match sample evidence');await page.getByRole('button',{name:'Save local correction'}).click();
 await page.getByRole('button',{name:'Simulate revision conflict'}).click();await expect(page.getByText('Version conflict. Reload latest issue before saving.')).toBeVisible();await expect(page.getByRole('button',{name:'Accept local issue'})).toBeDisabled();
 await page.getByRole('button',{name:'Reload latest issue'}).click();await page.getByLabel('Decision reason').fill('Checked source');await page.getByRole('button',{name:'Accept local issue'}).click();await expect(table.locator('tbody tr').first()).toContainText('accepted');
 await page.getByRole('button',{name:'Next issue'}).click();await page.getByLabel('Decision reason').fill('Unresolved mismatch');await page.getByRole('button',{name:'Reject local issue'}).click();await expect(table.locator('tbody tr').nth(1)).toContainText('rejected');
 await expect(page.getByRole('table',{name:'Sample review audit'})).toContainText('Unresolved mismatch');await page.screenshot({path:info.outputPath('review-audit.png'),fullPage:true});expect((await new AxeBuilder({page}).withTags(tags).analyze()).violations).toEqual([]);
 await page.getByLabel('Issue status').selectOption('accepted');await expect(table.locator('tbody tr')).toHaveCount(1);await page.getByLabel('Workspace',{exact:true}).selectOption('demo-operations');await expect(table).toContainText('OPS-');await expect(page.getByRole('table',{name:'Sample review audit'})).toHaveCount(0);expect(writes).toEqual([]);
});
test('automation state recovery and reset',async({page})=>{
 for(const [path,label,button,heading] of [['/app/workflows','Workflow state','Restore workflow editor','Workflow step editor'],['/app/reviews','Queue state','Restore review queue','Synthetic review issues']]){
 await page.goto(path);for(const state of ['loading','empty','error','permission','offline']){await page.getByLabel(label).selectOption(state);await page.getByRole('button',{name:button}).click();await expect(path.includes('reviews')?page.getByRole('table',{name:heading}):page.getByRole('heading',{name:heading})).toBeVisible()}}
});
