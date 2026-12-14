import {freezeFixture} from './freeze-fixture.ts';
// A deliberately incorrect extraction of the same fictional invoice used in Extraction.
import {invoiceFields,invoiceItems,invoiceTotalCents,decimal,lineTotalCents} from './extraction.ts';
export const reviewFields=[
 ...invoiceFields.map(field=>({id:field.key,label:field.label,source:field.value,kind:'field' as const})),
 ...invoiceItems.map(item=>({id:item.id,label:item.description+' amount',source:decimal(lineTotalCents(item)),kind:'amount' as const})),
 {id:'grand_total',label:'Grand total',source:decimal(invoiceTotalCents),kind:'amount' as const}
] as const;
export type ReviewId=typeof reviewFields[number]['id'];
export type ReviewValues=Record<ReviewId,string>;
export type ReviewEvent={kind:'correction';id:ReviewId;before:string;after:string}|{kind:'approval'};
export type ReviewState={values:ReviewValues;history:readonly ReviewEvent[];approved:boolean};
export const originalValues:Readonly<ReviewValues>=Object.freeze({...Object.fromEntries(reviewFields.map(field=>[field.id,field.source])),'row-2':'670.00',grand_total:'1520.00'} as ReviewValues);
export function initialReview():ReviewState{return {values:{...originalValues},history:[],approved:false}}
export function parseCents(value:string):number|null{
 if(!/^(0|[1-9][0-9]{0,8})[.][0-9]{2}$/.test(value))return null;
 const [whole,fraction]=value.split('.');return Number(whole)*100+Number(fraction);
}
export type ReviewIssue={id:ReviewId|'arithmetic';message:string};
export function validateReview(values:ReviewValues):ReviewIssue[]{
 const issues:ReviewIssue[]=[];
 for(const field of reviewFields){
  const value=values[field.id];
  if(field.kind==='amount'&&parseCents(value)===null){issues.push({id:field.id,message:field.label+': use a nonnegative amount with two decimal places.'});continue}
  if(value!==field.source)issues.push({id:field.id,message:field.label+': value differs from source.'});
 }
 const amounts=invoiceItems.map(item=>parseCents(values[item.id]));const total=parseCents(values.grand_total);
 if(total!==null&&amounts.every(amount=>amount!==null)&&amounts.reduce<number>((sum,amount)=>sum+(amount??0),0)!==total)issues.push({id:'arithmetic',message:'Line-item sum does not match grand total.'});
 return issues;
}
export function editReview(state:ReviewState,id:ReviewId,value:string):ReviewState{
 if(state.approved||!reviewFields.some(field=>field.id===id)||state.values[id]===value)return state;
 return {approved:false,values:{...state.values,[id]:value},history:[...state.history,{kind:'correction',id,before:state.values[id],after:value}]};
}
export function approveReview(state:ReviewState):ReviewState{
 if(state.approved||validateReview(state.values).length)return state;
 return {...state,approved:true,history:[...state.history,{kind:'approval'}]};
}

freezeFixture(reviewFields);
