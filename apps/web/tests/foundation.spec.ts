import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('shared form field connects label, hint and live validation',async({page})=>{
 await page.goto('/pricing');
 const input=page.getByRole('textbox',{name:'Pages per month'});
 await expect(input).toHaveAttribute('aria-describedby','usage-pages-hint');
 await input.fill('1.5');
 await expect(input).toHaveAttribute('aria-invalid','true');
 await expect(input).toHaveAccessibleDescription(/Whole pages.*whole number/i);
 await input.fill('200');
 await expect(input).toHaveAttribute('aria-invalid','false');
 await expect(input).toHaveAttribute('aria-describedby','usage-pages-hint');
 await expect(page.locator('#usage-pages-error')).toHaveCount(0);
 await page.goto('/contact');
 await page.getByRole('button',{name:'Validate sample inquiry'}).click();
 const topic=page.getByLabel('Inquiry topic');
 await expect(topic).toBeFocused();
 await expect(topic).toHaveAttribute('aria-describedby','contact-topic-error');
 await topic.selectOption('Technical integration');
 await expect(topic).toHaveAttribute('aria-invalid','false');
 await expect(topic).not.toHaveAttribute('aria-describedby',/contact-topic-error/);
 await expect(page.getByRole('button',{name:'Send inquiry (unavailable)'})).toBeDisabled();
});

for(const width of [320,375,390,768,1024,1440]){
 test('sample error recovery at '+width+'px',async({page},info)=>{
  await page.setViewportSize({width,height:900});
  await page.goto('/playground');
  const sample=page.locator('#playground').getByRole('combobox',{name:/Sample document/});
  // Wait for the interactive client before injecting a fixture-specific fault.
  await page.getByRole('button',{name:'JSON',exact:true}).click();
  await expect(page.locator('#playground pre')).toContainText('INV-001');
  await page.evaluate(()=>{
   const original=JSON.stringify;
   JSON.stringify=((value:unknown,...args:unknown[])=>{
    if(sessionStorage.getItem('foundation-test-fault')==='on'&&value&&typeof value==='object'&&'statement_date' in value&&'closing_balance' in value)throw new Error('Synthetic fixture test fault');
    return Reflect.apply(original,JSON,[value,...args]);
   }) as typeof JSON.stringify;
   sessionStorage.setItem('foundation-test-fault','on');
  });
  await sample.selectOption('statement');
  const fallback=page.getByRole('alert').filter({hasText:'Sample preview unavailable'});
  await expect(fallback).toBeVisible();
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width===390||width===1440){
   await fallback.screenshot({path:info.outputPath('foundation-error.png')});
   const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
   expect(results.violations).toEqual([]);
  }
  await page.evaluate(()=>sessionStorage.removeItem('foundation-test-fault'));
  const retry=page.getByRole('button',{name:'Restart sample preview'});
  await retry.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#playground').getByRole('combobox',{name:/Sample document/})).toHaveValue('invoice');
  await expect(fallback).toHaveCount(0);
  await page.locator('#playground').getByRole('combobox',{name:/Sample document/}).selectOption('statement');
  await expect(page.getByRole('img',{name:/Synthetic Supplier statement/})).toBeVisible();
  await page.reload();
  await expect(page.locator('#playground').getByRole('combobox',{name:/Sample document/})).toHaveValue('invoice');
 });
}
