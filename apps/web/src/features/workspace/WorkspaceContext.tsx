'use client';
import {createContext,useContext} from 'react';
import type {DemoWorkspace} from '@/demo/dashboard';
export const WorkspaceContext=createContext<DemoWorkspace>('demo-finance');
export function useDemoWorkspace(){return useContext(WorkspaceContext)}
