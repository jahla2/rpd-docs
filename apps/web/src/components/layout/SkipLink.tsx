'use client';
export function SkipLink(){return <a className="skip-link" href="#main" onClick={event=>{const target=document.getElementById('main');if(!target)return;event.preventDefault();target.focus({preventScroll:true});target.scrollIntoView({block:'start'});window.history.replaceState(window.history.state,'','#main')}}>Skip to content</a>}
