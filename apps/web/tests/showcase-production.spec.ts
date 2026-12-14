import {test,expect} from '@playwright/test';
test('development showcase is unavailable in production build',async({page})=>{
 const response=await page.goto('/dev/components');
 expect(response?.status()).toBe(404);
 await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'React component showcase'})).toHaveCount(0);
});
