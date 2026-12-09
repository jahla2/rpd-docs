import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../src/styles/tokens.css',import.meta.url),'utf8');
function color(name:string){const match=css.match(new RegExp('--'+name+':\\s*(#[0-9a-fA-F]{6})'));assert.ok(match,name);return match[1]}
function luminance(hex:string){const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(n=>n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4);return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722}
function contrast(a:string,b:string){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
describe('design token contrast',()=>{
 it('meets 4.5:1 for normal text in shared components',()=>{
  for(const [fg,bg] of [['text','surface'],['muted','surface'],['muted','background'],['surface','primary'],['primary','selected'],['success','success-tint'],['warning','warning-tint'],['danger','surface'],['accent','surface'],['accent','background'],['text','background'],['primary','surface'],['muted','selected'],['surface','code-surface']]){
   const ratio=contrast(color(fg),color(bg));assert.ok(ratio>=4.5,fg+' on '+bg+': '+ratio.toFixed(2));
  }
 });
 it('meets 3:1 for field boundaries and focus indicators on surrounding surfaces',()=>{
  for(const [fg,bg] of [['muted','surface'],['muted','background'],['danger','surface'],['danger','background'],['accent','surface'],['accent','background']])assert.ok(contrast(color(fg),color(bg))>=3,fg+' on '+bg);
 });
});
