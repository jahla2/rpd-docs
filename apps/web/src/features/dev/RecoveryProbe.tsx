'use client';
import {useState} from 'react';
import {Button} from '@/components/ui/controls';
export function RecoveryProbe(){
 const [failed,setFailed]=useState(false);
 if(failed)throw new Error('Fictional development recovery probe');
 return <main id="main" tabIndex={-1} className="container placeholder"><h1>Development recovery probe</h1><p>Local render-error test only.</p><Button onClick={()=>setFailed(true)}>Trigger sample render error</Button></main>
}
