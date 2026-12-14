import {dashboardFixtures,type DemoWorkspace} from './dashboard.ts';
import {freezeFixture} from './freeze-fixture.ts';
export type PageRef={id:string;documentId:string;name:string;page:number;kind:string};
export type PageGroup={name:string;pages:PageRef[]};
export function packetDocuments(workspace:DemoWorkspace){return dashboardFixtures[workspace].filter(d=>d.pages>=2&&(d.status==='completed'||d.status==='review')).slice(0,4)}
export function makePacket(workspace:DemoWorkspace,ids:readonly string[]):readonly PageRef[]{
 const docs=packetDocuments(workspace);
 if(!ids.length||new Set(ids).size!==ids.length||ids.some(id=>!docs.some(d=>d.id===id)))return [];
 return freezeFixture(ids.flatMap(id=>{const d=docs.find(x=>x.id===id)!;return Array.from({length:d.pages},(_,i)=>({id:id+':'+(i+1),documentId:id,name:d.name,page:i+1,kind:d.kind}))}));
}
export function suggestedRanges(pages:readonly PageRef[]){let start=1;const ranges:string[]=[];for(let i=0;i<pages.length;i++){if(i===pages.length-1||pages[i].documentId!==pages[i+1].documentId){ranges.push(start===i+1?String(start):start+'-'+(i+1));start=i+2}}return ranges.join(', ')}
export function validateRanges(text:string,count:number){
 const ranges:{start:number;end:number}[]=[];let expected=1;
 if(!count)return {ranges,error:'Select source documents.'};
 for(const part of text.split(',')){const m=/^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(part);if(!m)return {ranges:[],error:'Use page ranges such as 1-2, 3-4.'};const start=Number(m[1]),end=Number(m[2]??m[1]);
 if(start!==expected||end<start||end>count)return {ranges:[],error:'Ranges must cover every packet page once, in order, without gaps or overlaps.'};ranges.push({start,end});expected=end+1}
 return expected===count+1?{ranges,error:null}:{ranges:[],error:'Ranges must cover every packet page once, in order, without gaps or overlaps.'};
}
export function movePage(order:readonly string[],index:number,direction:-1|1){const next=index+direction;const copy=[...order];if(index>=0&&index<copy.length&&next>=0&&next<copy.length)[copy[index],copy[next]]=[copy[next],copy[index]];return copy}
export function organize(pages:readonly PageRef[],mode:'split'|'merge',ranges:string,order:readonly string[]):{groups:PageGroup[];error:string|null}{
 if(!pages.length)return {groups:[],error:'Select source documents.'};
 if(mode==='split'){const result=validateRanges(ranges,pages.length);return result.error?{groups:[],error:result.error}:{groups:result.ranges.map((r,i)=>({name:'Part '+(i+1),pages:pages.slice(r.start-1,r.end)})),error:null}}
 if(order.length!==pages.length||new Set(order).size!==pages.length||order.some(id=>!pages.some(p=>p.id===id)))return {groups:[],error:'Merge must preserve every source page exactly once.'};
 return {groups:[{name:'Merged preview',pages:order.map(id=>pages.find(p=>p.id===id)!)}],error:null};
}
export function lineageValid(pages:readonly PageRef[],groups:readonly PageGroup[]){const output=groups.flatMap(g=>g.pages);return pages.length>0&&groups.every(g=>g.pages.length>0)&&output.length===pages.length&&new Set(output.map(p=>p.id)).size===pages.length&&output.every(p=>pages.some(s=>s.id===p.id&&s.page===p.page&&s.documentId===p.documentId))}
