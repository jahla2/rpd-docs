'use client';
import {useState} from 'react';
import {PublicHero} from '@/components/layout/PublicPage';
import {CTA,Card,Section,Tag} from '@/components/ui/primitives';
import {FormField} from '@/components/ui/FormField';
import {Button,Input,Select} from '@/components/ui/controls';
import {Skeleton,StatePanel} from '@/components/ui/states';
type Mode='login'|'signup'|'forgot-password';
type Scenario='ready'|'invalid'|'loading';
const labels={login:'Sign in',signup:'Get started','forgot-password':'Reset password'} as const;
export function AuthPreview({mode}:{mode:Mode}){
 const [scenario,setScenario]=useState<Scenario>('ready');const [result,setResult]=useState(false);
 const invalid=scenario==='invalid';
 return <><PublicHero label="Account · Synthetic preview" title={labels[mode]} description="Explore the account interface with fixed fictional values only. Live authentication, registration and email delivery are unavailable. Do not enter credentials."/>
 <Section id="AU01" anchor="account-preview" kicker="Interactive preview" title="Try an illustrative account state."><div className="auth-preview-card"><Card title={labels[mode]+' sample'} tag={<Tag>Local simulation only</Tag>}>
 <FormField id="auth-scenario" label="Sample scenario"><Select value={scenario} onChange={e=>{setScenario(e.target.value as Scenario);setResult(false)}}><option value="ready">Ready</option><option value="invalid">Validation error</option><option value="loading">Loading</option></Select></FormField>
 {mode==='signup'&&<FormField id="sample-workspace" label="Sample workspace"><Input readOnly value="Fictional workspace"/></FormField>}
 <FormField id="sample-identity" label="Sample email" hint="Fixed fictional value; editing is unavailable." error={invalid?'The fictional email is invalid.':undefined}><Input readOnly value={invalid?'invalid-sample':'demo@example.invalid'}/></FormField>
 {mode!=='forgot-password'&&<FormField id="sample-secret" label="Password illustration" hint="No password field or credential collection is enabled."><Input readOnly value="••••••••"/></FormField>}
 <div className="actions"><Button busy={scenario==='loading'} busyLabel="Simulating loading…" disabled={invalid} onClick={()=>setResult(true)}>Run local preview</Button><Button variant="secondary" onClick={()=>{setScenario('ready');setResult(false)}}>Reset sample</Button></div>
 {scenario==='loading'&&<Skeleton label="Illustrative loading state"/>}
 {invalid&&<StatePanel kind="error" title="Sample validation failed" description="Choose Ready or reset the sample to recover."/>}
 {result&&<p role="status">Local preview complete. No account, session or email was created.</p>}
 </Card></div><div className="actions">{mode!=='login'&&<CTA href="/login" secondary>Sign in preview</CTA>}{mode!=='signup'&&<CTA href="/signup" secondary>Registration preview</CTA>}{mode!=='forgot-password'&&<CTA href="/forgot-password" secondary>Password recovery preview</CTA>}<CTA href="/" secondary>Back to home</CTA></div></Section></>
}
