'use client';
import { useRef,useState } from 'react';
import { FormField } from '@/components/ui/FormField';
import { Tag } from '@/components/ui/primitives';
import { topics,demoIdentity,demoMessages,validateInquiry } from './contact-model';
export function ContactPreview(){
 const [topic,setTopic]=useState('');
 const [message,setMessage]=useState('none');
 const [consent,setConsent]=useState(false);
 const [attempted,setAttempted]=useState(false);
 const [success,setSuccess]=useState(false);
 const result=useRef<HTMLDivElement>(null);
 const errors=attempted?validateInquiry(topic,message,consent):{};
 function reset(){setTopic('');setMessage('none');setConsent(false);setAttempted(false);setSuccess(false)}
 function validate(){setAttempted(true);const next=validateInquiry(topic,message,consent);if(Object.keys(next).length){setSuccess(false);document.getElementById(next.topic?'contact-topic':next.message?'contact-message':'contact-consent')?.focus();return}setSuccess(true)}
 const text=demoMessages.find(m=>m.id===message)?.text??'';
 return <div className="card contact-form-card">
 <Tag tone="planned">Local demonstration only</Tag><h2 id="inquiry-heading">Preview an inquiry</h2><p>Only fixed fictional identity and message samples are supported. Nothing is transmitted, saved or sent to a company.</p>
 <form className="contact-form" aria-labelledby="inquiry-heading" noValidate onSubmit={e=>{e.preventDefault();validate()}}>
 <div className="grid two"><FormField id="contact-name" label="Full name (sample)"><input id="contact-name" value={demoIdentity.name} readOnly autoComplete="off"/></FormField><FormField id="contact-email" label="Work email (sample)"><input id="contact-email" type="email" value={demoIdentity.email} readOnly autoComplete="off"/></FormField></div>
 <FormField id="contact-company" label="Company (sample)"><input id="contact-company" value={demoIdentity.company} readOnly autoComplete="off"/></FormField>
 <FormField id="contact-topic" label="Inquiry topic" error={errors.topic}><select id="contact-topic" value={topic} aria-invalid={Boolean(errors.topic)} aria-describedby={errors.topic?'contact-topic-error':undefined} onChange={e=>{setTopic(e.target.value);setSuccess(false)}}><option value="">Select a topic</option>{topics.map(t=><option key={t} value={t}>{t}</option>)}</select></FormField>
 <FormField id="contact-message" label="Sample inquiry" error={errors.message}><select id="contact-message" value={message} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message?'contact-message-error':undefined} onChange={e=>{setMessage(e.target.value);setSuccess(false)}}>{demoMessages.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}</select></FormField>
 <FormField id="contact-message-text" label="Message preview"><textarea id="contact-message-text" rows={4} readOnly value={text} placeholder="Choose a fictional inquiry above." autoComplete="off"/></FormField>
 <div className="consent-field"><label htmlFor="contact-consent"><input id="contact-consent" type="checkbox" checked={consent} aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent?'contact-consent-error':undefined} onChange={e=>{setConsent(e.target.checked);setSuccess(false)}}/>I understand this is a local preview and no message will be sent.</label>{errors.consent&&<p className="field-error" role="alert" id="contact-consent-error">{errors.consent}</p>}</div>
 <div className="actions contact-actions"><button type="submit" className="button button-primary">Validate sample inquiry</button><button type="button" className="button button-secondary" onClick={reset}>Reset preview</button><button type="button" className="button button-secondary" disabled>Send inquiry (unavailable)</button></div>
 <div ref={result} role="status" aria-live="polite" className={success?'contact-success':'contact-result'}>{success?'Sample validated locally. No message was sent or stored.':''}</div>
 </form></div>
}
