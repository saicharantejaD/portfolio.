import React,{useEffect,useRef} from 'react';
import * as THREE from 'three';

export default function WebGLSculpture({active,onReady,onFailure}){
 const mount=useRef(null),running=useRef(active),callbacks=useRef({onReady,onFailure});
 running.current=active;callbacks.current={onReady,onFailure};
 useEffect(()=>{
  const node=mount.current;
  let renderer,scene,camera,root,raf=0,observer,env,failed=false,last=0,elapsed=0,slowFrames=0,dirty=true,first=true,dead=false;
  const pointer=new THREE.Vector2(),crystals=[];
  const dispose=()=>{
    dead=true;cancelAnimationFrame(raf);observer?.disconnect();
    node.removeEventListener('pointermove',move);node.removeEventListener('pointerleave',leave);
    if(renderer){renderer.domElement.removeEventListener('webglcontextlost',lost);renderer.domElement.remove();}
    if(scene)scene.traverse(obj=>{obj.geometry?.dispose();if(obj.material)obj.material.dispose()});
    env?.dispose();renderer?.dispose();renderer?.forceContextLoss();
  };
  const fail=()=>{if(!failed&&!dead){failed=true;cancelAnimationFrame(raf);callbacks.current.onFailure()}};
  const lost=e=>{e.preventDefault();fail()};
  function move(e){if(e.pointerType!=='mouse')return;const b=node.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height*2-1));dirty=true;}
  function leave(){pointer.set(0,0);dirty=true}
  function resize(){if(!renderer||!camera)return;const w=node.clientWidth,h=node.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true}
  try{
   renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1));renderer.setClearColor(0xffffff,0);
   renderer.domElement.setAttribute('aria-hidden','true');node.appendChild(renderer.domElement);
   renderer.domElement.addEventListener('webglcontextlost',lost);
   scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(40,1,.1,50);camera.position.set(0,.1,6.8);
   scene.add(new THREE.HemisphereLight(0xf4ffff,0x7993ac,2.3));
   const light=(color,intensity,x,y,z)=>{const l=new THREE.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)};
   light(0xffffff,3.1,4,5,7);light(0x70dce9,2.0,-4,1,4);light(0xcaddf8,1.3,3,-3,-1);
   // Small, locally generated studio reflection map; no external HDR or transmission render passes.
   const studio=document.createElement('canvas');studio.width=256;studio.height=128;const ctx=studio.getContext('2d');
   if(ctx){const g=ctx.createLinearGradient(0,0,0,128);g.addColorStop(0,'#f5fdff');g.addColorStop(.48,'#7998ac');g.addColorStop(.55,'#d4e9f5');g.addColorStop(1,'#647d94');ctx.fillStyle=g;ctx.fillRect(0,0,256,128);ctx.fillStyle='#ffffff';ctx.fillRect(8,6,62,40);ctx.fillStyle='#bdf8ff';ctx.fillRect(154,23,56,46);env=new THREE.CanvasTexture(studio);env.mapping=THREE.EquirectangularReflectionMapping;env.colorSpace=THREE.SRGBColorSpace;}
   root=new THREE.Group();root.rotation.set(.17,-.12,0);scene.add(root);
   const mesh=(geometry,material,rotation)=>{const m=new THREE.Mesh(geometry,material);if(rotation)m.rotation.set(...rotation);root.add(m);return m}
   const material=(color,opacity=1,reflectivity=.32)=>new THREE.MeshPhongMaterial({color,shininess:110,specular:0xffffff,envMap:env,reflectivity,transparent:opacity<1,opacity,depthWrite:opacity===1,side:THREE.DoubleSide});
   mesh(new THREE.TorusGeometry(1.56,.17,12,64),material(0xc0f2f6,.72,.5),[.5,.25,.25]);
   mesh(new THREE.TorusGeometry(1.78,.105,10,64),material(0xa7e7f4,.76,.5),[1.38,-.16,-.45]);
   mesh(new THREE.TorusGeometry(1.24,.075,10,64),material(0xe3fbff,.84,.6),[-.8,1.1,.2]);
   mesh(new THREE.SphereGeometry(.76,32,24),material(0xc5d5e0,1,.9));
   for(let i=0;i<7;i++){const m=mesh(new THREE.OctahedronGeometry(.1+i%3*.045,0),material(i%2?0xa8e9f5:0xb5cbeb,1,.5),[i*.5,i*.8,i*.2]);m.position.set(Math.sin(i*2.399)*2.12,Math.cos(i*2.399)*1.8,Math.sin(i*1.67)*.9);crystals.push({m,y:m.position.y})}
   node.addEventListener('pointermove',move,{passive:true});node.addEventListener('pointerleave',leave);
   if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(resize);observer.observe(node)}resize();
   function loop(now){
    if(dead||failed)return;raf=requestAnimationFrame(loop);
    if(!running.current){last=now;slowFrames=0;if(!dirty&&!first)return}
    else if(now-last<1000/24&&!dirty&&!first)return;
    const delta=last?Math.min((now-last)/1000,.08):0;
    if(running.current){if(last&&now-last>100)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);if(slowFrames>=8){fail();return}elapsed+=delta}
    last=now;
    root.rotation.y=THREE.MathUtils.lerp(root.rotation.y,pointer.x*.24+elapsed*.08,.12);
    root.rotation.x=THREE.MathUtils.lerp(root.rotation.x,pointer.y*.12+.17,.12);
    root.position.y=Math.sin(elapsed*.65)*.09;
    for(const [i,{m,y}] of crystals.entries()){m.position.y=y+Math.sin(elapsed*.8+i)*.09;m.rotation.y=elapsed*.25+i*.8}
    try{renderer.render(scene,camera);dirty=false;if(first){first=false;callbacks.current.onReady()}}catch{fail()}
   }
   raf=requestAnimationFrame(loop);
  }catch{fail()}
  return dispose;
 },[]);
 return <div ref={mount} className="sculpture-webgl" aria-hidden="true"/>
}
