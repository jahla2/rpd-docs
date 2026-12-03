import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {workspaceDestinations} from '../src/features/workspace/navigation';
for(const width of [320,375,390,768,1024,1440]){
 test('workspace shell at '+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto('/app');expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading',{level:1})).toHaveText('Overview');
  await expect(page.locator('.workspace-preview-notice')).toContainText('Development preview');
  await expect(page.getByLabel('Workspace',{exact:true})).toHaveValue('demo-finance');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width>=1024)await expect(page.getByRole('navigation',{name:'Workspace navigation'})).toBeVisible();else await expect(page.getByRole('button',{name:'Menu',exact:true})).toBeVisible();
  expect(errors).toEqual([]);
  await page.screenshot({path:info.outputPath('workspace-shell.png'),fullPage:true});
  expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
 });
}
test('desktop collapse, workspace selection and all module links',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/app');
 await page.getByRole('button',{name:'Collapse sidebar'}).click();await expect(page.locator('.workspace-sidebar')).toHaveCSS('width','64px');
 await expect(page.getByRole('navigation',{name:'Workspace navigation'}).getByRole('link',{name:'Documents',exact:true})).toHaveAccessibleName('Documents');
 expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
 await page.getByRole('button',{name:'Expand sidebar'}).click();await expect(page.locator('.workspace-sidebar')).toHaveCSS('width','240px');
 await page.getByLabel('Workspace',{exact:true}).selectOption('demo-operations');
 const nav=page.getByRole('navigation',{name:'Workspace navigation'});
 for(const item of workspaceDestinations.filter(item=>item.path.startsWith('/app'))){
  await nav.getByRole('link',{name:item.label,exact:true}).click();await expect(page).toHaveURL(item.path);
  await expect(page.getByRole('heading',{level:1})).toHaveText(item.label);await expect(nav.getByRole('link',{name:item.label,exact:true})).toHaveAttribute('aria-current','page');
  await expect(page.getByLabel('Workspace',{exact:true})).toHaveValue('demo-operations');
 }
 await nav.getByRole('link',{name:'API Documentation'}).click();await expect(page).toHaveURL('/docs');
});
test('mobile drawer focus, keyboard navigation and resize',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/app');
 const menu=page.getByRole('button',{name:'Menu',exact:true});
 await menu.focus();await page.keyboard.press('Enter');
 const dialog=page.getByRole('dialog',{name:'Workspace menu'});
 await expect(dialog.getByRole('button',{name:'Close menu'})).toBeFocused();
 await page.screenshot({path:info.outputPath('workspace-drawer.png')});
 await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(menu).toBeFocused();
 await menu.click();await dialog.getByRole('link',{name:'Documents',exact:true}).click();await expect(dialog).not.toBeVisible();await expect(page).toHaveURL('/app/documents');
 await expect(page.getByRole('heading',{level:1})).toHaveText('Documents');await expect(page.getByRole('heading',{name:'Module UI planned'})).toBeVisible();
 await menu.click();await page.setViewportSize({width:1440,height:900});await expect(dialog).not.toBeVisible();await expect(page.getByRole('navigation',{name:'Workspace navigation'})).toBeVisible();
});
test('local search, notifications, upload and account never write to API',async({page})=>{
 const writes:string[]=[];page.on('request',r=>{if(r.url().includes('/api/v1/')||['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url())});
 await page.goto('/app');await page.getByRole('button',{name:'Search',exact:true}).click();
 const search=page.getByRole('dialog',{name:'Search workspace pages'});await search.getByLabel('Find a module').fill('schema studio');await search.getByRole('link',{name:'Schema Studio'}).click();
 await expect(search).not.toBeVisible();await expect(page).toHaveURL('/app/schemas');
 for(const [trigger,title,content] of [['Notifications','Notifications preview','No sample notifications'],['Upload','Upload unavailable','No file can be selected'],['Account','Demo account','No account or session exists']]){
  await page.getByRole('button',{name:trigger,exact:true}).click();const dialog=page.getByRole('dialog',{name:title});await expect(dialog).toContainText(content);await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();
 }
 await expect(page.locator('input[type=file],input[type=password],input[type=email]')).toHaveCount(0);expect(writes).toEqual([]);
 const response=await page.goto('/app/unknown');expect(response?.status()).toBe(404);
});
