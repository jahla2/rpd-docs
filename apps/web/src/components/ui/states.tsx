import type {ReactNode} from 'react';
export type Status='queued'|'processing'|'completed'|'review'|'failed';
const labels:Record<Status,string>={queued:'Queued',processing:'Processing',completed:'Completed',review:'Review required',failed:'Failed'};
export function StatusBadge({status}:{status:Status}){return <span className={'ui-status ui-status-'+status}>{labels[status]}</span>}
export function Skeleton({label='Loading content'}:{label?:string}){return <div className="ui-state" role="status"><span>{label}</span><div className="ui-skeleton" aria-hidden="true"><span/><span/><span/></div></div>}
export function StatePanel({kind,title,description,action}:{kind:'empty'|'error'|'permission';title:string;description:string;action?:ReactNode}){
 return <div className={'ui-state ui-state-'+kind} role={kind==='error'?'alert':undefined}><h3>{title}</h3><p>{description}</p>{action&&<div>{action}</div>}</div>
}
export function Toast({message,onDismiss}:{message:string;onDismiss:()=>void}){
 return <div className={message?'ui-toast':'ui-toast-idle'}><p role="status" aria-live="polite">{message}</p>{message&&<button type="button" className="button button-secondary compact" onClick={onDismiss}>Dismiss notification</button>}</div>
}
