import type {ButtonHTMLAttributes,InputHTMLAttributes,SelectHTMLAttributes,TextareaHTMLAttributes,ReactNode} from 'react';

type ButtonProps=ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'primary'|'secondary';busy?:boolean;busyLabel?:string};
export function Button({variant='primary',busy,busyLabel='Working…',disabled,type='button',className='',children,...props}:ButtonProps){
 return <button {...props} type={type} className={['button','button-'+variant,busy!==undefined?'ui-action-button':'',className].filter(Boolean).join(' ')} disabled={disabled||busy} aria-busy={busy||undefined}>{busy===undefined?children:<span className="ui-button-content"><span className="ui-button-label" aria-hidden={busy||undefined}>{children}</span>{busy&&<span className="ui-button-busy"><span className="ui-spinner" aria-hidden="true"/>{busyLabel}</span>}</span>}</button>
}
export function IconButton({label,children,...props}:Omit<ButtonProps,'aria-label'|'children'>&{label:string;children:ReactNode}){
 return <Button {...props} aria-label={label} className={['ui-icon-button',props.className].filter(Boolean).join(' ')}><span aria-hidden="true">{children}</span></Button>
}
export function Input({className='',...props}:InputHTMLAttributes<HTMLInputElement>){return <input {...props} className={['ui-control',className].filter(Boolean).join(' ')}/>}
export function Select({className='',...props}:SelectHTMLAttributes<HTMLSelectElement>){return <select {...props} className={['ui-control',className].filter(Boolean).join(' ')}/>}
export function Textarea({className='',...props}:TextareaHTMLAttributes<HTMLTextAreaElement>){return <textarea {...props} className={['ui-control',className].filter(Boolean).join(' ')}/>}
