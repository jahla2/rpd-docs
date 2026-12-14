import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {articles,findArticle} from '../src/features/marketing/resources/articles.ts';
import {previewRoutes,isImplementedPublicPath,isMarketingPlaceholderPath} from '../src/features/marketing/navigation.ts';
describe('completed public preview registry',()=>{
 it('has unique article slugs, complete original guides and implemented destinations',()=>{
  assert.equal(new Set(articles.map(a=>a.slug)).size,articles.length);
  for(const article of articles){assert.match(article.slug,/^[a-z0-9-]+$/);assert.equal(findArticle(article.slug),article);assert.ok(article.sections.length>=3);assert.ok(article.sections.every(([title,body])=>title.length>0&&body.length>40));assert.ok(isImplementedPublicPath(article.related))}
  assert.equal(findArticle('missing'),undefined);
 });
 it('leaves no known public route in the placeholder catch-all',()=>{
  for(const path of Object.keys(previewRoutes)){assert.ok(isImplementedPublicPath(path),path);assert.equal(isMarketingPlaceholderPath(path),false,path)}
  assert.equal(isImplementedPublicPath('/app'),false);
 });
});
