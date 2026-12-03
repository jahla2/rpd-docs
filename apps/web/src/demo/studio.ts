import {dashboardFixtures,type DemoDocument,type DemoWorkspace} from './dashboard.ts';
import {freezeFixture} from './freeze-fixture.ts';
export type StudioField={id:string;label:string;raw:string|null;page:number|null;uncertain?:boolean};
export type Evidence={id:string;page:number;x:number;y:number;width:number;height:number;text:string};
export type StudioSample={document:DemoDocument;fields:readonly StudioField[];evidence:readonly Evidence[];rows:readonly {id:string;description:string;value:string}[];unit:string;ready:boolean};
export function findStudioDocument(id:string,workspace?:DemoWorkspace){
 const source=workspace?dashboardFixtures[workspace]:[...dashboardFixtures['demo-finance'],...dashboardFixtures['demo-operations']];
 return source.find(doc=>doc.id===id);
}
export function studioId(path:string){const match=/^\/app\/documents\/([A-Z]+-[0-9]{3})$/.exec(path);return match&&findStudioDocument(match[1])?match[1]:null}
export function makeStudioSample(doc:DemoDocument):StudioSample{
 const packing=doc.kind==='Packing list',second=Math.min(2,doc.pages),unit=packing?'units':'USD';
 const rows=[{id:'line-1',description:packing?'Sample cartons':'Sample service A',value:packing?'12':'125.00'},{id:'line-2',description:packing?'Sample crates':'Sample service B',value:packing?'8':'75.00'}];
 const fields:StudioField[]=[
 {id:'reference',label:'Document reference',raw:'REF-'+doc.id,page:1},
 {id:'issuer',label:'Issuer',raw:'Fictional supplier',page:1},
 {id:'date',label:'Document date',raw:doc.day,page:1},
 {id:'unit',label:packing?'Unit':'Currency',raw:unit,page:1},
 {id:'total',label:packing?'Total quantity':'Total amount',raw:packing?'20':'200.00',page:second},
 {id:'optional_note',label:'Optional note',raw:null,page:null,uncertain:true}
 ];
 const evidence:Evidence[]=fields.filter(field=>field.page!==null&&field.raw!==null).map((field,i)=>({id:field.id,page:field.page!,x:24,y:i===4?328:104+i*36,width:352,height:28,text:field.label+': '+field.raw}));
 for(let i=0;i<rows.length;i++){const row=rows[i];evidence.push({id:row.id+'-description',page:second,x:24,y:246+i*34,width:214,height:28,text:row.description},{id:row.id+'-value',page:second,x:244,y:246+i*34,width:132,height:28,text:row.value})}
 return freezeFixture({document:{...doc},fields,evidence,rows,unit,ready:doc.status==='completed'||doc.status==='review'});
}
export type StudioValues=Record<string,string|null>;
export type StudioVersion={number:number;values:StudioValues;reason:string};
export function initialStudio(sample:StudioSample):StudioVersion{
 return {number:1,values:Object.fromEntries(sample.fields.map(field=>[field.id,field.id==='reference'?'UNVERIFIED':field.raw])),reason:'Fictional extraction result'};
}
export function validateStudio(sample:StudioSample,values:StudioValues){
 return sample.fields.flatMap(field=>values[field.id]!==field.raw?[{id:field.id,message:field.label+': draft differs from immutable sample evidence.'}]:[]);
}
export function saveStudio(sample:StudioSample,versions:readonly StudioVersion[],base:number,draft:StudioValues,reason:string):{versions:readonly StudioVersion[];error:string|null}{
 const latest=versions[versions.length-1];
 if(!sample.ready)return {versions,error:'Sample results unavailable.'};
 if(latest.number!==base)return {versions,error:'Version conflict. Reload latest sample version before saving.'};
 if(validateStudio(sample,draft).length)return {versions,error:'Resolve evidence mismatches before saving.'};
 if(!reason.trim())return {versions,error:'A review reason is required.'};
 return {versions:[...versions,{number:latest.number+1,values:{...draft},reason:reason.trim()}],error:null};
}
