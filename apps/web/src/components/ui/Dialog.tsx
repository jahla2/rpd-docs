'use client';
import {useId,useRef,type ReactNode} from 'react';
import {Button} from './controls';

export function Dialog({triggerLabel,title,children}:{triggerLabel:string;title:string;children:ReactNode}){
 const id=useId();
 const dialog=useRef<HTMLDialogElement>(null);
 const trigger=useRef<HTMLButtonElement>(null);
 const close=useRef<HTMLButtonElement>(null);
 function open(){if(dialog.current?.open)return;dialog.current?.showModal();close.current?.focus()}
 return <><button ref={trigger} type="button" className="button button-secondary" aria-haspopup="dialog" onClick={open}>{triggerLabel}</button>
 <dialog ref={dialog} className="ui-dialog" aria-labelledby={id} onClose={()=>{const focused=document.activeElement;if(!focused||focused===document.body||dialog.current?.contains(focused))trigger.current?.focus()}}>
 <div className="ui-dialog-top"><h2 id={id}>{title}</h2><button ref={close} type="button" className="button button-secondary compact" onClick={()=>dialog.current?.close()}>Close dialog</button></div>
 {children}<div className="actions"><Button onClick={()=>dialog.current?.close()}>Done</Button></div>
 </dialog></>
}
