import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {samples} from '../src/demo/fixtures.ts';
import {classificationSamples} from '../src/demo/classification.ts';
import {invoiceItems,invoiceOutput,invoiceSchema} from '../src/demo/extraction.ts';
import {logisticsCases,packingLine} from '../src/demo/logistics.ts';
import {contractFields,initialContract} from '../src/demo/contracts.ts';
import {procurementCases} from '../src/demo/procurement.ts';
import {sampleSources,sampleErp,initialRecon,loadErp} from '../src/demo/reconciliation.ts';
import {reviewFields,initialReview} from '../src/demo/review.ts';
import {sourcePages,splitPreview} from '../src/demo/splitting.ts';
import {scenarios,initialVersions} from '../src/demo/workflows.ts';
import {authPreviewPaths,isMarketingPlaceholderPath,isAuthPreviewPath,isPreviewPath,isImplementedPublicPath,previewRoutes} from '../src/features/marketing/navigation.ts';
describe('foundation isolation',()=>{
 it('protects shared fixtures including nested records',()=>{
  for(const value of [samples,samples[0].fields,samples[0].fields[0],classificationSamples[0].lines[0],invoiceItems[0],invoiceOutput.line_items[0],invoiceSchema.properties.line_items.items.properties,procurementCases[0].po,contractFields,contractFields[0],packingLine,logisticsCases[0],sampleSources[0],sampleErp[0],reviewFields[0],sourcePages[0].lines,scenarios[0],splitPreview([2])[0].pages[0]])assert.ok(Object.isFrozen(value));
  assert.throws(()=>{samples[0].fields[0].value='changed'},TypeError);
  assert.notEqual(samples[0].fields[0].value,'changed');
 });
 it('keeps mutable working state independent across review and reconciliation sessions',()=>{
  const a=initialReview(),b=initialReview();a.values.grand_total='0.00';assert.notEqual(a.values.grand_total,b.values.grand_total);
  const x=loadErp(initialRecon()),y=loadErp(initialRecon());
  assert.notEqual(x.sources[0],y.sources[0]);assert.notEqual(x.erp[0],y.erp[0]);
  assert.notEqual(initialVersions()[0].config,initialVersions()[0].config);
  const contractA=initialContract(),contractB=initialContract();contractA.payment='changed';assert.notEqual(contractA.payment,contractB.payment);
 });
 it('keeps auth previews out of the marketing catch-all and workspace out of public previews',()=>{
  for(const path of authPreviewPaths){assert.ok(isImplementedPublicPath(path));assert.ok(isPreviewPath(path));assert.ok(isAuthPreviewPath(path));assert.equal(isMarketingPlaceholderPath(path),false)}
  assert.ok(isImplementedPublicPath('/solutions/logistics'));
  assert.equal(isMarketingPlaceholderPath('/solutions/logistics'),false);
  for(const path of Object.keys(previewRoutes))assert.equal(isMarketingPlaceholderPath(path),!isAuthPreviewPath(path)&&!isImplementedPublicPath(path),path);
  for(const path of ['/app','/app/documents','/admin','/admin/tenants','/dev/components','/dev/recovery'])assert.equal(isPreviewPath(path),false);
 });
});
