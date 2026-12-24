import React, {Component, lazy, Suspense, useEffect, useRef, useState} from 'react';
const WebGLSculpture=lazy(()=>import('./WebGLSculpture.jsx'));

class PreviewBoundary extends Component{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onFailure()}
 render(){return this.state.failed?null:this.props.children}
}

function LightweightSculpture(){return <div className="sculpture-tilt" aria-hidden="true"><div className="sculpture-fallback"><div className="fallback-orbit orbit-one"/><div className="fallback-orbit orbit-two"/><div className="fallback-core"/>{Array.from({length:5},(_,i)=><i className={"fallback-crystal crystal-"+i} key={i}/>)}</div></div>}

export default function Sculpture(){
 const wrapper=useRef(null),frame=useRef(0);
 const [visible,setVisible]=useState(true);
 const [foreground,setForeground]=useState(!document.hidden);
 const [mode,setMode]=useState(false);
 const [ready,setReady]=useState(false);
 const [notice,setNotice]=useState('');
 const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const active=visible&&foreground&&!reduced;
 useEffect(()=>{
  const node=wrapper.current;
  const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.05}):null;
  observer?.observe(node);
  const onVisibility=()=>setForeground(!document.hidden);
  document.addEventListener('visibilitychange',onVisibility);
  const m=window.matchMedia('(prefers-reduced-motion: reduce)'),onMotion=()=>setReduced(m.matches);
  m.addEventListener?.('change',onMotion);
  return()=>{observer?.disconnect();document.removeEventListener('visibilitychange',onVisibility);m.removeEventListener?.('change',onMotion);cancelAnimationFrame(frame.current)};
 },[]);
 function fallback(){setMode(false);setReady(false);setNotice('Lightweight animation active.')}
 function onPointerMove(e){
   if(!active||mode||e.pointerType!=='mouse'||frame.current)return;
   const x=e.clientX,y=e.clientY;
   frame.current=requestAnimationFrame(()=>{frame.current=0;const node=wrapper.current;if(!node)return;const box=node.getBoundingClientRect();node.style.setProperty('--tilt-x',((y-box.top)/box.height-.5)*-10+'deg');node.style.setProperty('--tilt-y',((x-box.left)/box.width-.5)*10+'deg')});
 }
 function reset(){cancelAnimationFrame(frame.current);frame.current=0;wrapper.current?.style.setProperty('--tilt-x','0deg');wrapper.current?.style.setProperty('--tilt-y','0deg')}
 return <div ref={wrapper} className={'sculpture-wrap '+(active?'sculpture-active':'sculpture-paused')} onPointerMove={onPointerMove} onPointerLeave={reset}>
  <div className="sculpture-halo"/>
  <div className="sculpture-image" role="img" aria-label="Abstract chrome sphere surrounded by icy-blue orbital rings and floating crystals">
   {(!mode||!ready)&&<LightweightSculpture/>}
   {mode&&<PreviewBoundary onFailure={fallback}><Suspense fallback={null}><WebGLSculpture active={active} onReady={()=>setReady(true)} onFailure={fallback}/></Suspense></PreviewBoundary>}
  </div>
  <div className="sculpture-controls"><button type="button" className="sculpture-mode" aria-pressed={mode} onClick={()=>{reset();setNotice('');setReady(false);setMode(v=>!v)}}>{mode?(ready?'Use lightweight mode':'Cancel 3D loading'):'Enable interactive 3D'}</button>{notice&&<span role="status" className="sculpture-notice">{notice}</span>}</div>
 </div>
}
