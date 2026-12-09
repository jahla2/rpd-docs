import {freezeFixture} from './freeze-fixture.ts';
import {schemas,eligibleDocuments} from './runs.ts';
import {makeStudioSample} from './studio.ts';
import type {DemoWorkspace} from './dashboard.ts';
export const fieldTypes=['string','integer','decimal','date','boolean','object','array'] as const;
export type FieldType=typeof fieldTypes[number];
export type Field={id:string;parent:string|null;key:string;type:FieldType;required:boolean;source:string;instructions:string;example:string};
export type Draft={schemaId:string;name:string;guidelines:string;fields:Field[]};
export type Revision={version:number;draft:Draft};
export const sourceKeys=['reference','issuer','date','unit','total','optional_note','line_items','description','value'] as const;
const field=(id:string,key:string,type:FieldType,source:string,parent:string|null=null,required=true):Field=>({id,parent,key,type,source,required,instructions:'',example:''});
export function templateDraft(schemaId:string):Draft{
 const schema=schemas.find(s=>s.id===schemaId)??schemas[0],packing=schema.kind==='Packing list';
 return {schemaId:schema.id,name:schema.kind+' sample schema',guidelines:'Preserve sample evidence; missing values remain null.',fields:[
 field('f1','reference','string','reference'),field('f2','issuer','string','issuer'),field('f3','date','date','date'),field('f4','unit','string','unit'),field('f5','total',packing?'integer':'decimal','total'),
 field('f6','line_items','array','line_items'),field('f7','description','string','description','f6'),field('f8','value',packing?'integer':'decimal','value','f6')
 ]};
}
export function manualDraft(schemaId:string):Draft{return {...templateDraft(schemaId),fields:[field('f1','reference','string','reference')]}}
export function sampleProposal(draft:Draft):Draft{
 if(draft.fields.some(f=>f.parent===null&&f.key==='optional_note'))return draft;
 return {...draft,fields:[...draft.fields,field(nextFieldId(draft),'optional_note','string','optional_note',null,false)]};
}
export function nextFieldId(draft:Draft){return 'f'+(Math.max(0,...draft.fields.map(f=>Number(f.id.slice(1))||0))+1)}
export function addField(draft:Draft,parent:string|null):Draft{
 if(parent!==null&&!draft.fields.some(f=>f.id===parent&&['array','object'].includes(f.type)))return draft;
 const id=nextFieldId(draft);return {...draft,fields:[...draft.fields,field(id,'field_'+id.slice(1),'string','',parent,false)]};
}
export function removeField(draft:Draft,id:string):Draft{
 const removed=new Set([id]);let changed=true;
 while(changed){changed=false;for(const f of draft.fields)if(f.parent&&removed.has(f.parent)&&!removed.has(f.id)){removed.add(f.id);changed=true}}
 return {...draft,fields:draft.fields.filter(f=>!removed.has(f.id))};
}
export function updateField(draft:Draft,id:string,patch:Partial<Omit<Field,'id'|'parent'>>):Draft{
 if(patch.type&&!['object','array'].includes(patch.type)&&draft.fields.some(f=>f.parent===id))return draft;
 return {...draft,fields:draft.fields.map(f=>f.id===id?{...f,...patch}:f)};
}
export function validateDraft(draft:Draft):string[]{
 const errors:string[]=[],ids=new Set<string>();
 if(!draft.name.trim())errors.push('Schema name is required.');
 if(!schemas.some(s=>s.id===draft.schemaId))errors.push('Unknown sample schema.');
 if(!draft.fields.length)errors.push('Add at least one field.');
 for(const f of draft.fields){
  if(ids.has(f.id))errors.push('Duplicate field ID: '+f.id);ids.add(f.id);
  if(!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(f.key)||['__proto__','prototype','constructor'].includes(f.key))errors.push('Invalid field key: '+f.key);
  if(draft.fields.filter(x=>x.parent===f.parent&&x.key===f.key).length>1)errors.push('Duplicate sibling key: '+f.key);
  if(!fieldTypes.includes(f.type))errors.push('Invalid field type: '+f.key);
  if(f.parent!==null&&!draft.fields.some(x=>x.id===f.parent&&['object','array'].includes(x.type)))errors.push('Invalid parent: '+f.key);
  const seen=new Set([f.id]);let p=f.parent,depth=0;
  while(p!==null){if(seen.has(p)){errors.push('Cyclic field: '+f.key);break}seen.add(p);depth++;p=draft.fields.find(x=>x.id===p)?.parent??null}
  if(depth>4)errors.push('Maximum sample nesting is four levels: '+f.key);
  if(['array','object'].includes(f.type)&&!draft.fields.some(x=>x.parent===f.id))errors.push('Add children to '+f.key);
  if(f.source&&!sourceKeys.some(k=>k===f.source))errors.push('Unknown source mapping: '+f.key);
  if(f.type==='array'&&f.source!=='line_items')errors.push('Array '+f.key+' must map to line_items.');
  if(f.type==='object'&&f.source)errors.push('Object '+f.key+' groups fields and must have no source mapping.');
 }
 return [...new Set(errors)];
}
type Output=string|number|boolean|null|Output[]|{[key:string]:Output};
type Source=Record<string,unknown>;
export function testDraft(workspace:DemoWorkspace,draft:Draft){
 const structural=validateDraft(draft);
 const cases=eligibleDocuments(workspace,draft.schemaId).slice(0,2);
 if(structural.length)return {signature:JSON.stringify(draft),errors:structural,cases:[]};
 function project(parent:string|null,source:Source,errors:string[],prefix:string):Record<string,Output>{
  return Object.fromEntries(draft.fields.filter(f=>f.parent===parent).map(f=>{
   const path=prefix+f.key;const raw=f.source&&Object.hasOwn(source,f.source)?source[f.source]:null;let value:Output=null;
   if(f.type==='object')value=project(f.id,source,errors,path+'.');
   else if(f.type==='array'&&Array.isArray(raw))value=raw.map((r,i)=>project(f.id,r as Source,errors,path+'['+i+'].'));
   else if(raw!==null&&raw!==undefined){
    if(f.type==='string'&&typeof raw==='string')value=raw;
    else if(f.type==='integer'&&typeof raw==='string'&&/^-?(0|[1-9][0-9]*)$/.test(raw)&&Number.isSafeInteger(Number(raw)))value=Number(raw);
    else if(f.type==='decimal'&&typeof raw==='string'&&/^-?[0-9]+[.][0-9]{2}$/.test(raw))value=raw;
    else if(f.type==='date'&&typeof raw==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(raw)&&!Number.isNaN(Date.parse(raw))&&new Date(raw).toISOString().slice(0,10)===raw)value=raw;
    else if(f.type==='boolean'&&typeof raw==='boolean')value=raw;
    else errors.push(path+': source type mismatch.');
   }
   if(value===null&&f.required)errors.push(path+': required source value missing.');
   return [f.key,value];
  }));
 }
 return {signature:JSON.stringify(draft),errors:cases.length?[]:['No compatible samples available.'],cases:cases.map(doc=>{const sample=makeStudioSample(doc),errors:string[]=[];const source={...Object.fromEntries(sample.fields.map(f=>[f.id,f.raw])),line_items:sample.rows};const output=project(null,source,errors,'');return {documentId:doc.id,output,errors}})};
}
export type SampleTest=ReturnType<typeof testDraft>;
export function canPublish(draft:Draft,test:SampleTest|null){return Boolean(test&&test.signature===JSON.stringify(draft)&&!validateDraft(draft).length&&!test.errors.length&&test.cases.length&&test.cases.every(c=>!c.errors.length))}
export function saveRevision(draft:Draft,history:readonly Revision[],test:SampleTest|null,confirmed:boolean):readonly Revision[]{
 if(!confirmed||!canPublish(draft,test))return history;
 if(history.length&&JSON.stringify(history[history.length-1].draft)===JSON.stringify(draft))return history;
 return [...history,freezeFixture({version:(history[history.length-1]?.version??0)+1,draft:structuredClone(draft)})];
}
export function diffDraft(before:Draft,after:Draft){
 const differences:string[]=[];
 if(before.name!==after.name)differences.push('Changed schema name');
 if(before.guidelines!==after.guidelines)differences.push('Changed guidelines');
 for(const f of before.fields){const current=after.fields.find(x=>x.id===f.id);if(!current)differences.push('Removed '+f.key);else if(JSON.stringify(f)!==JSON.stringify(current))differences.push('Changed '+f.key+' → '+current.key)}
 for(const f of after.fields)if(!before.fields.some(x=>x.id===f.id))differences.push('Added '+f.key);
 return differences;
}
