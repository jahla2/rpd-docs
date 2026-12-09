'use client';
import {RouteRecovery} from '@/components/layout/RouteRecovery';
export default function ErrorView({reset}:{error:Error & {digest?:string};reset:()=>void}){return <RouteRecovery reset={reset}/>}
