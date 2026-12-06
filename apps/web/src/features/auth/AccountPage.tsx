import Link from 'next/link';
import {Brand} from '@/components/ui/primitives';
import {Icon} from '@/components/ui/Icon';
import {FormField} from '@/components/ui/FormField';
import {Input,Button} from '@/components/ui/controls';
import {AccountPortal} from '@/components/ui/pro-sign-in-animation';
type Mode='login'|'signup'|'forgot-password';
const copy={
 login:{title:'Sign in',description:'Welcome back to RPD Docs.',action:'Sign in'},
 signup:{title:'Create your account',description:'Get started with RPD Docs.',action:'Create account'},
 'forgot-password':{title:'Reset password',description:'Recover access to your account.',action:'Send reset link'}
} as const;
// UI only. No credential collection, submission, session or fake success.
export function AccountPage({mode}:{mode:Mode}){
 const content=copy[mode];
 return <div className="account-shell"><AccountPortal/>
  <header className="account-header"><Brand/><Link className="account-home" href="/"><Icon name="chevronLeft" size="small"/>Back to home</Link></header>
  <main id="main" tabIndex={-1} className="account-main">
   <section className="account-card" aria-labelledby="account-heading">
    <div className="account-heading"><div className="account-mark"><Icon name={mode==='forgot-password'?'lock':'document'} size="feature"/></div><h1 id="account-heading">{content.title}</h1><p>{content.description}</p></div>
    <p id="account-notice" className="account-notice">Account services are not connected yet.</p>
    <fieldset className="account-fields" disabled aria-describedby="account-notice">
     <legend className="account-sr-only">Account details</legend>
     {mode==='signup'&&<><FormField id="account-name" label="Full name"><Input disabled placeholder="Your full name" autoComplete="off"/></FormField><FormField id="account-workspace" label="Workspace name"><Input disabled placeholder="Your workspace" autoComplete="off"/></FormField></>}
     <FormField id="account-email" label="Email address"><Input disabled type="email" placeholder="you@company.com" autoComplete="off"/></FormField>
     {mode!=='forgot-password'&&<FormField id="account-password" label="Password"><Input disabled type="password" placeholder={mode==='signup'?'Create a password':'Enter your password'} autoComplete="off"/></FormField>}
     {mode==='signup'&&<FormField id="account-confirm" label="Confirm password"><Input disabled type="password" placeholder="Confirm your password" autoComplete="off"/></FormField>}
     <Button disabled className="account-submit">{content.action}<Icon name="arrowRight"/></Button>
    </fieldset>
    <nav aria-label="Account navigation" className="account-links">
     {mode==='login'?<><Link href="/forgot-password">Forgot password?</Link><p>New to RPD Docs? <Link href="/signup">Create an account</Link></p></>:mode==='signup'?<p>Already have an account? <Link href="/login">Sign in</Link></p>:<Link href="/login">Back to sign in</Link>}
    </nav>
   </section>
  </main>
  <footer className="account-footer"><span>RPD Docs</span><nav aria-label="Legal navigation"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><label className="account-motion-preference"><input id="account-reduce-motion" type="checkbox"/>Reduce motion</label></nav></footer>
 </div>
}
