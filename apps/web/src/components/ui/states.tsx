import type {ReactNode} from 'react';
import {Icon} from './Icon';
export type Status='queued'|'processing'|'completed'|'review'|'failed';
const labels:Record<Status,string>={queued:'Queued',processing:'Processing',completed:'Completed',review:'Review required',failed:'Failed'};
export function StatusBadge({status}:{status:Status}){return <span className={'ui-status ui-status-'+status}>{labels[status]}</span>}
export function Skeleton({label='Loading content',variant='lines'}:{label?:string;variant?:'lines'|'metrics'}){return <div className="ui-state ui-state-loading" role="status"><span className="ui-loading-label"><span className="ui-spinner" aria-hidden="true"/>{label}</span>{variant==='metrics'?<div className="ui-skeleton-metrics" aria-hidden="true">{Array.from({length:4},(_,i)=><div className="ui-skeleton ui-skeleton-metric" key={i}><span/><span/></div>)}</div>:<div className="ui-skeleton" aria-hidden="true"><span/><span/><span/></div>}</div>}
export function StatePanel({kind,title,description,action}:{kind:'empty'|'error'|'permission'|'offline';title:string;description:string;action?:ReactNode}){
 return <div className={'ui-state ui-state-'+kind} role={kind==='error'||kind==='offline'?'alert':undefined}><div className="ui-state-heading"><Icon name={kind==='permission'?'api-keys':kind==='empty'?'document':'jobs'}/><h3>{title}</h3></div><p>{description}</p>{action&&<div>{action}</div>}</div>
}
export function Toast({message,onDismiss}:{message:string;onDismiss:()=>void}){
 return <div className={message?'ui-toast':'ui-toast-idle'}><p role="status" aria-live="polite" aria-atomic="true">{message}</p>{message&&<button type="button" className="button button-secondary compact" onClick={onDismiss}>Dismiss notification</button>}</div>
}
