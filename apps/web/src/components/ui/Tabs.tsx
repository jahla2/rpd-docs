'use client';
import {useId,useState,type ReactNode,type KeyboardEvent} from 'react';

export type TabItem={id:string;label:string;content:ReactNode};
export function Tabs({label,items}:{label:string;items:readonly TabItem[]}){
 const id=useId();
 const [active,setActive]=useState(0);
 const index=active<items.length?active:0;
 if(!items.length)return null;
 function keyboard(event:KeyboardEvent<HTMLButtonElement>,current:number){
  const next=event.key==='ArrowRight'?(current+1)%items.length:event.key==='ArrowLeft'?(current+items.length-1)%items.length:event.key==='Home'?0:event.key==='End'?items.length-1:null;
  if(next===null)return;
  event.preventDefault();setActive(next);
  event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role=tab]')[next]?.focus();
 }
 return <div className="ui-tabs"><div role="tablist" aria-label={label} className="ui-tablist">{items.map((item,i)=><button key={item.id} type="button" role="tab" id={id+'-tab-'+i} aria-selected={index===i} aria-controls={id+'-panel-'+i} tabIndex={index===i?0:-1} onClick={()=>setActive(i)} onKeyDown={event=>keyboard(event,i)}>{item.label}</button>)}</div>
 {items.map((item,i)=><div key={item.id} role="tabpanel" id={id+'-panel-'+i} aria-labelledby={id+'-tab-'+i} hidden={index!==i} tabIndex={0} className="ui-tabpanel">{item.content}</div>)}</div>
}
