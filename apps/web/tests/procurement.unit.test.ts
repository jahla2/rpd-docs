import {it} from 'node:test';
import assert from 'node:assert/strict';
import {compareOrder,procurementCases} from '../src/demo/procurement.ts';
it('compares four fictional cases without treating amount alone as an identity match',()=>{
 const [aligned,quantity,price,identity]=procurementCases.map(c=>compareOrder(c.po,c.invoice));
 assert.equal(aligned.aligned,true);assert.equal(aligned.difference,0);
 assert.deepEqual(quantity.issues,['Quantity mismatch']);assert.equal(quantity.difference,5000);
 assert.deepEqual(price.issues,['Unit price mismatch']);assert.equal(price.difference,3000);
 assert.equal(identity.difference,0);assert.equal(identity.aligned,false);assert.deepEqual(identity.issues,['Purchase order reference mismatch']);
});
it('rejects currency, supplier, item and invalid monetary or quantity values',()=>{
 const {po,invoice}=procurementCases[0];
 for(const change of [{supplier:'OTHER'},{sku:'OTHER'},{quantity:-1},{unitCents:1.25},{quantity:Number.MAX_SAFE_INTEGER},{supplier:''}]){
  assert.equal(compareOrder(po,{...invoice,...change}).aligned,false);
 }
 const other=compareOrder(po,{...invoice,currency:'NZD'});assert.equal(other.aligned,false);assert.equal(other.difference,null);
 assert.equal(compareOrder({...po,order:''},{...invoice,order:''}).aligned,false);
});
