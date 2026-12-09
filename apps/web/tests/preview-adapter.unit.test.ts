import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {previewAdapter} from '../src/demo/preview-adapter.ts';

describe('local preview adapter',()=>{
 it('isolates nested field data between readers',()=>{
  const first=previewAdapter.readSample('invoice');
  first.fields[0].value='Changed';
  first.fields.pop();
  first.name='Changed';
  const second=previewAdapter.readSample('invoice');
  assert.equal(second.name,'Invoice');
  assert.equal(second.fields.length,5);
  assert.equal(second.fields[0].value,'Sample Trading Ltd.');
  assert.equal(JSON.parse(previewAdapter.serialize(second)).grand_total,'1250.00');
 });
 it('returns independent sample listings and safe selection',()=>{
  const listing=previewAdapter.listSamples();
  listing[0].name='Changed';
  listing.pop();
  assert.equal(previewAdapter.listSamples().length,3);
  assert.equal(previewAdapter.listSamples()[0].name,'Invoice');
  assert.equal(previewAdapter.readSample('invalid').id,'invoice');
 });
});
