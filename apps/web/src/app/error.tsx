'use client';
import Link from 'next/link';
export default function ErrorView({reset}:{error:Error & {digest?:string};reset:()=>void}){return <main id="main" tabIndex={-1} className="container placeholder"><h1>Something went wrong.</h1><p>The preview could not load. No data was submitted.</p><button className="button button-primary" onClick={reset}>Try again</button><Link href="/">Return to home</Link></main>}
