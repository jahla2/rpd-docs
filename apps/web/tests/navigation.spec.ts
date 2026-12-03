import {test,expect} from '@playwright/test';
import {navGroups,previewRoutes,isPreviewPath,isImplementedPublicPath,destinationHeading} from '../src/features/marketing/navigation';

for(const width of [1440,1024,390]){
 for(const group of navGroups){
  test('click every '+group.label+' destination at '+width+'px',async({page})=>{
   await page.setViewportSize({width,height:900});
   for(const [name,url] of group.links){
    await page.goto('/');
    if(width>=1024){
     const nav=page.getByRole('navigation',{name:'Main navigation'});
     await nav.getByRole('button',{name:group.label,exact:true}).click();
     const link=nav.getByRole('link',{name,exact:true});
     await expect(link).toHaveAttribute('href',url);
     // Exercise the nested subtitle as well as the anchor itself.
     await link.locator('small').click();
    }else{
     await page.getByRole('button',{name:/Menu/}).click();
     const dialog=page.getByRole('dialog',{name:'Mobile navigation'});
     await dialog.locator('summary').filter({hasText:new RegExp('^'+group.label+'$')}).click();
     await dialog.getByRole('link',{name,exact:true}).click();
     await expect(dialog).not.toBeVisible();
    }
    await expect(page).toHaveURL(url);
    if(isPreviewPath(url)){
     await expect(page.getByRole('heading',{level:1})).toHaveText(destinationHeading(url));
     await expect(page.getByRole('heading',{name:'Interface in development'})).toHaveCount(isImplementedPublicPath(url)?0:1);
     await expect(page.locator('.marketing-header')).toBeVisible();
    }else await expect(page.locator('#developers')).toBeVisible();
   }
  });
 }
}
test('desktop company keyboard, escape, outside click and browser history',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Main navigation'});
 const company=nav.getByRole('button',{name:'Company',exact:true});
 await company.focus();await page.keyboard.press('Enter');await page.keyboard.press('Tab');
 await expect(nav.getByRole('link',{name:'About us',exact:true})).toBeFocused();
 await page.keyboard.press('Escape');await expect(company).toBeFocused();await expect(company).toHaveAttribute('aria-expanded','false');
 await company.click();await page.getByRole('heading',{level:1}).click();await expect(company).toHaveAttribute('aria-expanded','false');
 await company.click();await nav.getByRole('link',{name:'Contact',exact:true}).click();await expect(page).toHaveURL('/contact');await expect(page.getByRole('heading',{level:1})).toHaveText('Contact RPD Docs');
 await page.goBack();await expect(page).toHaveURL('/');await page.goForward();await expect(page).toHaveURL('/contact');await expect(page.getByRole('heading',{level:1})).toHaveText('Contact RPD Docs');
 await page.reload();await expect(page.getByRole('heading',{level:1})).toHaveText('Contact RPD Docs');
});
test('direct header and footer navigation with shared preview shell',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Pricing',exact:true}).click();await expect(page).toHaveURL('/pricing');
 await page.locator('.nav-actions').getByRole('link',{name:'Sign in'}).click();await expect(page).toHaveURL('/login');await expect(page.getByRole('heading',{level:1})).toHaveText('Sign in');
 const footer=page.locator('footer');
 for(const [name,url] of [['About us','/about'],['Contact','/contact'],['Privacy','/privacy'],['Terms','/terms'],['Pricing','/pricing']] as const){
  await footer.getByRole('link',{name,exact:true}).click();await expect(page).toHaveURL(url);await expect(page.getByRole('heading',{level:1})).toHaveText(destinationHeading(url));
 }
 await page.locator('.nav-actions').getByRole('link',{name:'Get started'}).click();await expect(page).toHaveURL('/#playground');
 for(const url of Object.keys(previewRoutes))expect(isPreviewPath(url)).toBe(true);
});
