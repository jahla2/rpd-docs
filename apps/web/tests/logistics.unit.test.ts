import {it} from 'node:test';
import assert from 'node:assert/strict';
import {compareDelivery,packingLine,logisticsCases} from '../src/demo/logistics.ts';
it('distinguishes aligned, short, damaged, wrong shipment and missing evidence',()=>{
 const [complete,short,damage,wrong,missing]=logisticsCases.map(c=>compareDelivery(packingLine,c.receipt));
 assert.equal(complete.aligned,true);assert.equal(complete.difference,0);assert.equal(complete.usable,20);
 assert.deepEqual(short.issues,['Short delivery']);assert.equal(short.difference,-3);assert.equal(short.usable,17);
 assert.deepEqual(damage.issues,['Damaged items']);assert.equal(damage.difference,0);assert.equal(damage.usable,18);
 assert.deepEqual(wrong.issues,['Shipment reference mismatch']);assert.equal(wrong.difference,null);assert.equal(wrong.usable,null);
 assert.deepEqual(missing.issues,['Missing delivery receipt']);assert.equal(missing.difference,null);assert.equal(missing.usable,null);
});
it('rejects incompatible units, identifiers and impossible counts; flags overdelivery',()=>{
 const receipt={...packingLine,damaged:0};
 for(const change of [{unit:'units'},{order:'OTHER'},{sku:'OTHER'},{quantity:-1},{quantity:1.5},{damaged:21},{damaged:-1},{quantity:Number.MAX_SAFE_INTEGER+1}]){
  const result=compareDelivery(packingLine,{...receipt,...change});assert.equal(result.aligned,false);assert.equal(result.difference,null);assert.equal(result.usable,null);
 }
 const excess=compareDelivery(packingLine,{...receipt,quantity:21});assert.deepEqual(excess.issues,['Excess delivery']);assert.equal(excess.difference,1);
 const blank=compareDelivery({...packingLine,shipment:''},{...receipt,shipment:''});assert.equal(blank.aligned,false);assert.equal(blank.difference,null);
});
