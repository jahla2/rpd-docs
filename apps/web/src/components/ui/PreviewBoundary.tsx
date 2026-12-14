'use client';
import { Component, type ReactNode } from 'react';

export class PreviewBoundary extends Component<{children:ReactNode},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){
  if(this.state.failed)return <div className="card" role="alert"><h3>Sample preview unavailable</h3><p>The local sample could not be displayed. No documents were processed or submitted.</p><button type="button" className="button button-primary" onClick={()=>this.setState({failed:false})}>Restart sample preview</button></div>;
  return this.props.children;
 }
}
