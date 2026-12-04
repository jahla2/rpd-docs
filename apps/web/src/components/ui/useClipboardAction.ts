'use client';
import {useRef,useState} from 'react';

// Local clipboard only. The synchronous lock also guards re-entry before React commits disabled state.
export function useClipboardAction(){
 const pending=useRef(false);
 const revision=useRef(0);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 function clear(){revision.current+=1;setMessage('')}
 async function copy(text:string,success:string,failure:string,onFailure?:()=>void){
  if(pending.current)return;
  pending.current=true;const attempt=++revision.current;setBusy(true);setMessage('');
  try{
   await navigator.clipboard.writeText(text);
   if(revision.current===attempt)setMessage(success);
  }catch{
   if(revision.current===attempt){setMessage(failure);onFailure?.()}
  }finally{pending.current=false;setBusy(false)}
 }
 return {busy,message,clear,copy};
}
