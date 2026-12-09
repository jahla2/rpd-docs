import {freezeFixture} from './freeze-fixture.ts';
export type ContractField={id:string;label:string;page:number|null;clause:string|null;source:string|null;extracted:string|null};
export const contractFields=freezeFixture<readonly ContractField[]>([
 {id:'reference',label:'Agreement reference',page:1,clause:'Agreement ID: AGR-301.',source:'AGR-301',extracted:'AGR-301'},
 {id:'counterparty',label:'Counterparty',page:1,clause:'Supplier: Sample Services Ltd.',source:'Sample Services Ltd.',extracted:'Sample Services Ltd.'},
 {id:'start',label:'Effective date',page:1,clause:'The term begins on 1 January 2027.',source:'2027-01-01',extracted:'2027-01-01'},
 {id:'end',label:'End date',page:2,clause:'The term ends on 31 December 2027.',source:'2027-12-31',extracted:'2027-12-31'},
 {id:'payment',label:'Payment terms',page:2,clause:'Payment is due within 30 days of an accepted invoice.',source:'30 days',extracted:'60 days'},
 {id:'renewal',label:'Renewal notice',page:null,clause:null,source:null,extracted:null}
]);
export type ContractValues=Record<string,string|null>;
export function initialContract():ContractValues{return Object.fromEntries(contractFields.map(f=>[f.id,f.extracted]))}
export function fieldStatus(field:ContractField,value:string|null|undefined){
 if(field.source===null||field.clause===null||field.page===null)return 'missing' as const;
 return field.source===value?'aligned' as const:'mismatch' as const;
}
export function contractIssues(values:ContractValues){return contractFields.filter(f=>fieldStatus(f,values[f.id])!=='aligned')}
export function correctContract(values:ContractValues,id:string):ContractValues{
 const field=contractFields.find(f=>f.id===id);
 if(!field||fieldStatus(field,values[id])!=='mismatch')return values;
 return {...values,[id]:field.source};
}
