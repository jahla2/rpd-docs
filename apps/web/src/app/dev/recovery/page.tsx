import {notFound} from 'next/navigation';
import {RecoveryProbe} from '@/features/dev/RecoveryProbe';
export const metadata={title:'Development recovery probe',robots:{index:false,follow:false}};
export default function Page(){
 if(process.env.NODE_ENV!=='development')notFound();
 return <RecoveryProbe/>;
}
