import { cloneElement, type ReactElement } from 'react';

type ControlProps = { id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling' };

export function FormField({id,label,hint,error,children}:{id:string;label:string;hint?:string;error?:string;children:ReactElement<ControlProps>}){
 const existing=(children.props['aria-describedby']??'').split(/\s+/).filter(value=>value&&value!==id+'-hint'&&value!==id+'-error');
 const descriptions=[...new Set([...existing,...(hint?[id+'-hint']:[]),...(error?[id+'-error']:[])])].join(' ');
 const control=cloneElement(children,{id,'aria-describedby':descriptions||undefined,'aria-invalid':error?true:children.props['aria-invalid']??false});
 return <div className="form-field"><label htmlFor={id}>{label}</label>{control}{hint&&<p className="field-hint" id={id+'-hint'}>{hint}</p>}{error&&<p className="field-error" id={id+'-error'} role="alert">{error}</p>}</div>;
}
