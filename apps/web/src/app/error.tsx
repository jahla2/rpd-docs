'use client';
export default function ErrorView({reset}:{error:Error & {digest?:string};reset:()=>void}){return <main id="main" className="container placeholder"><h1>Something went wrong.</h1><p>The preview could not load. No data was submitted.</p><button className="button button-primary" onClick={reset}>Try again</button><a href="/">Return to home</a></main>}
