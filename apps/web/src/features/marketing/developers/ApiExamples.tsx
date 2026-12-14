'use client';
import {useState} from 'react';
import {Tag} from '@/components/ui/primitives';
import {examples} from './api-reference';
export function ApiExamples(){
 const [selected,setSelected]=useState<string>('upload');
 const [feedback,setFeedback]=useState('');
 const example=examples.find(e=>e.id===selected)??examples[0];
 async function copy(){try{await navigator.clipboard.writeText(example.request);setFeedback('Command copied.')}catch{setFeedback('Select the command text to copy manually.')}}
 return <div className="playground recon-demo docs-demo">
 <div className="play-toolbar"><div><strong>Local API examples</strong><Tag>Illustrative only</Tag></div></div>
 <div className="recon-layout"><div className="recon-results"><h3>Choose a request</h3><div className="field-list">{examples.map(e=><button key={e.id} type="button" className="field-button recon-row" aria-pressed={e.id===selected} onClick={()=>{setSelected(e.id);setFeedback('')}}><span><strong>{e.label}</strong></span></button>)}</div></div>
 <div className="recon-inspector"><h3>{example.label}</h3><p>{example.description}</p><div className="code-card"><div className="code-toolbar"><Tag>Shell command</Tag><button type="button" className="button button-secondary compact" onClick={copy}>Copy command</button></div><pre className="code-block" tabIndex={0} aria-label="Example request">{example.request}</pre><p role="status" className="copy-feedback">{feedback}</p></div><div className="code-card"><div className="code-toolbar"><Tag>{example.status}</Tag></div><pre className="code-block" tabIndex={0} aria-label="Illustrative response">{example.response}</pre></div><p className="muted">Placeholder identifiers and synthetic responses. This page does not execute requests or collect credentials.</p></div></div></div>
}
