import type {DemoWorkspace} from './dashboard.ts';
import {freezeFixture} from './freeze-fixture.ts';
export const fields=['reference','supplier','currency','amount','date'] as const;
export type Field=typeof fields[number];
export type Mapping=Record<Field,number>;
export type RecordRow={id:string;reference:string;supplier:string;currency:string;cents:number;date:string};
export type SampleFormat='CSV'|'XLSX';
export const defaultMapping:Mapping={reference:0,supplier:1,currency:2,amount:3,date:4};
const prefix=(w:DemoWorkspace)=>w==='demo-finance'?'FIN':'OPS';
export function sampleRows(w:DemoWorkspace,format:SampleFormat,invalid=false):string[][]{
 const p=prefix(w),supplier=p+' Supplies';
 const rows=[[p+'-AP-01',supplier,'USD','100.00','2026-12-01'],[p+'-AP-02',supplier,'USD','200.02','2026-12-02'],[p+'-AP-03',supplier,'USD','300.00','2026-12-03'],[p+'-AP-03',supplier,'USD','300.00','2026-12-03'],[p+'-AP-04',supplier,'EUR','400.00','2026-12-03']];
 // Both fixed formats expose the same columns; no real parser or file input.
 return rows.slice(0,format==='CSV'?5:3).map((r,i)=>invalid&&i===0?[...r.slice(0,3),'not an amount',r[4]]:r);
}
export function parseCents(value:string):number|null{
 if(!/^\d{1,10}(?:\.\d{1,2})?$/.test(value.trim()))return null;
 const [whole,fraction='']=value.trim().split('.');
 return Number(whole)*100+Number(fraction.padEnd(2,'0'));
}
export function money(cents:number){const n=Math.abs(cents);return (cents<0?'-':'')+Math.floor(n/100)+'.'+String(n%100).padStart(2,'0')}
function validDate(value:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T00:00:00Z');return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===value}
export function validateImport(rows:readonly (readonly string[])[],mapping:Mapping){
 const errors:string[]=[],records:RecordRow[]=[];
 if(new Set(fields.map(f=>mapping[f])).size!==fields.length||fields.some(f=>!Number.isInteger(mapping[f])||mapping[f]<0||mapping[f]>=5))return {errors:['Map every required field to a distinct source column.'],records};
 const seen=new Set<string>();
 rows.forEach((row,i)=>{
 const read=(f:Field)=>(row[mapping[f]]??'').trim();
 const reference=read('reference').toUpperCase(),supplier=read('supplier'),currency=read('currency').toUpperCase(),date=read('date'),cents=parseCents(read('amount'));
 if(!reference||!supplier||!['USD','EUR'].includes(currency)||cents===null||!validDate(date)){errors.push('Row '+(i+1)+': invalid required value, currency, amount or date.');return}
 const key=JSON.stringify([supplier.toUpperCase(),reference,currency]);if(seen.has(key))errors.push('Row '+(i+1)+': duplicate supplier/reference/currency.');seen.add(key);
 records.push({id:'ERP-'+(i+1),reference,supplier,currency,cents,date});
 });
 return {errors,records};
}
export function sourceRecords(w:DemoWorkspace):RecordRow[]{
 const p=prefix(w),supplier=p+' Supplies';
 return [10000,20000,30000,40000,50000].map((cents,i)=>({id:p+'-DOC-'+(i+1),reference:p+'-AP-0'+(i+1),supplier,currency:'USD',cents,date:'2026-12-0'+Math.min(i+1,3)}));
}
export type MatchStatus='Matched exact'|'Matched tolerance'|'Conflict'|'Unmatched';
export type Match={source:RecordRow;candidates:RecordRow[];status:MatchStatus;difference:number|null;reason:string};
export function reconcile(source:readonly RecordRow[],target:readonly RecordRow[],tolerance:number):Match[]{
 if(!Number.isSafeInteger(tolerance)||tolerance<0||tolerance>100)throw new Error('Invalid sample tolerance');
 return source.map(s=>{
 const candidates=target.filter(t=>t.reference===s.reference&&t.supplier.toUpperCase()===s.supplier.toUpperCase());
 const t=candidates[0],sameSource=source.filter(x=>x.reference===s.reference&&x.supplier.toUpperCase()===s.supplier.toUpperCase());
 const difference=candidates.length===1&&t.currency===s.currency?s.cents-t.cents:null;
 const status:MatchStatus=!candidates.length?'Unmatched':candidates.length!==1||sameSource.length!==1||difference===null||Math.abs(difference)>tolerance?'Conflict':difference===0?'Matched exact':'Matched tolerance';
 return {source:s,candidates,status,difference,reason:!candidates.length?'No supplier/reference candidate':candidates.length!==1||sameSource.length!==1?'Ambiguous or duplicate reference':difference===null?'Currency mismatch':status==='Conflict'?'Outside amount tolerance':status==='Matched exact'?'Equal amounts':'Within configured tolerance'};
 });
}
export const exportFields=['reference','supplier','currency','amount','date','status'] as const;
export type ExportField=typeof exportFields[number];
export type ExportFormat='JSON'|'CSV'|'XLSX';
export function exportVersions(w:DemoWorkspace){
 const rows=sourceRecords(w);
 return freezeFixture([{id:prefix(w)+'-V1',approved:true,rows:rows.slice(0,1)},{id:prefix(w)+'-V2',approved:false,rows:rows.slice(1,3)}]);
}
export function exportPreview(w:DemoWorkspace,id:string,columns:readonly ExportField[],format:ExportFormat){
 const version=exportVersions(w).find(v=>v.id===id);
 if(!version?.approved||!columns.length||new Set(columns).size!==columns.length||columns.some(c=>!exportFields.includes(c)))return null;
 const rows=version.rows.map(r=>Object.fromEntries(columns.map(c=>[c,c==='amount'?money(r.cents):c==='status'?'Approved sample':r[c]])));
 const quote=(s:string)=>'"'+s.replaceAll('"','""')+'"';
 const content=format==='JSON'?JSON.stringify(rows,null,2):format==='CSV'?[columns.map(quote).join(','),...rows.map(r=>columns.map(c=>quote(r[c])).join(','))].join('\n'):null;
 return freezeFixture({id,columns:[...columns],format,rows,content});
}
