import {notFound} from 'next/navigation';
import {ComponentShowcase} from '@/features/dev/ComponentShowcase';
export const metadata={title:'Development component showcase | RPD Docs',robots:{index:false,follow:false}};
export default function Page(){
 if(process.env.NODE_ENV!=='development')notFound();
 return <ComponentShowcase/>;
}
