import type {Sample} from '@/demo/fixtures';

// Shared local fixture renderer, used by both the hero and the full playground.
export function SampleSource({sample,selected}:{sample:Sample;selected:number}){
 return <svg viewBox="0 0 420 480" role="img" aria-label={'Synthetic '+sample.name+' with highlighted '+sample.fields[selected].label} className="sample-svg"><rect x="8" y="8" width="404" height="464" rx="5" fill="var(--surface)" stroke="var(--border)"/><text x="32" y="49" fontSize="17" fontWeight="700" fill="var(--text)">{sample.heading}</text><text x="32" y="72" fontSize="12" fill="var(--muted)">SYNTHETIC SAMPLE · NOT A REAL RECORD</text>{sample.fields.map((f,i)=><g key={f.key}><text x="32" y={110+i*55} fontSize="12" fill="var(--muted)">{f.label}</text><rect x="27" y={116+i*55} width="366" height="29" rx="3" fill={selected===i?'var(--evidence)':'var(--background)'} stroke={selected===i?'var(--primary)':'none'}/><text x="34" y={135+i*55} fontSize="15" fontWeight="600" fill="var(--text)">{f.value}</text></g>)}<path d="M32 407 H388" stroke="var(--border)"/><text x="32" y="435" fontSize="12" fill="var(--muted)">Illustration rendered from demo fixture geometry.</text></svg>;
}
export function SampleFields({sample,selected,onSelect,indices,preview=false}:{sample:Sample;selected:number;onSelect:(index:number)=>void;indices?:readonly number[];preview?:boolean}){
 return <div className="field-list">{sample.fields.map((f,i)=>indices&&!indices.includes(i)?null:<button key={f.key} type="button" aria-label={preview?'Preview '+f.label+': '+f.value:undefined} aria-pressed={selected===i} className="field-button" onClick={()=>onSelect(i)}><span><small>{f.label}</small><strong>{f.value}</strong></span><span className="field-evidence">Page 1</span></button>)}</div>;
}
