'use client';
import Link from 'next/link';
// Root-layout failures cannot rely on the layout or imported design tokens.
export default function GlobalError({reset}:{error:Error & {digest?:string};reset:()=>void}){
 return <html lang="en"><body style={{fontFamily:'system-ui,sans-serif',color:'#172033',background:'#fff',margin:0}}><main style={{maxWidth:680,margin:'48px auto',padding:24}}><h1>Unable to load RPD Docs.</h1><p>Try reloading the preview. No error details or private data are displayed.</p><button type="button" style={{minHeight:44,padding:'8px 16px'}} onClick={reset}>Try again</button> <Link href="/" style={{color:'#2855D9'}}>Return to home</Link></main></body></html>
}
