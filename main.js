const $=s=>document.querySelector(s)
const sections=Array.from(document.querySelectorAll('main section'))
// Project artwork shares the same model library as the larger stage.
const modelFor=[0,null,4,5,6,7]
const projectSlide=1
const projectArt=[1,2,3].map(id=>({id,paint:software($('#work-'+id),true)}))
const miniPoints=new Float32Array(4*26000)
let lastPaint=-1
function paintProjects(time,force=false){
  if(!force&&lastPaint>=0&&time-lastPaint<.035)return
  lastPaint=time
  for(const {id,paint} of projectArt){
    project(miniPoints,prepare(id),id,time+id*.4,mx*.55,my*.4,0,0)
    paint(miniPoints)
  }
}
const links=Array.from(document.querySelectorAll('.timeline a'))
const route=makeRoute($('.route'),$('.rail'),links)
const roomCanvas=$('#room'),scene=$('#scene'),base=$('#base')
let cloud=$('#cloud')
const motion=$('#pause'),cue=$('.cue')
const prefersStill=matchMedia('(prefers-reduced-motion: reduce)')
const stacked=matchMedia('(max-width:800px),(max-aspect-ratio:10/11)')
let paused=prefersStill.matches, active=-1,sceneId=-1,dirty=true
let pos=0,wx=0,wy=0,mx=0,my=0,scrollOffset=0
let centers=[],scale=1,clock=0,prev=0,frame=0,boot=0
let cache=[],points=new Float32Array(4*count)
let render
const ambience=makeAmbience($('#ambience'))
attachHalo($('#halo'))
const cursor={x:0,y:0,energy:0}
let pulse=0
const turn=$('#turn'),radians=Math.PI/180
let pointer=null,origin=0,startAngle=0,angle=0,manual=0,holdUntil=0
let travel=-1
const arrival=new Float32Array(4*count)
function rotateTo(degrees){
  manual=clamp(degrees,-46,46)
  holdUntil=clock+2
  turn.setAttribute('aria-valuenow',Math.round(manual))
  turn.setAttribute('aria-valuetext',Math.abs(manual)<.5?'Facing forward':
    Math.round(Math.abs(manual))+' degrees '+(manual<0?'left':'right'))
  redraw()
}
turn.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  pointer=e.pointerId
  origin=e.clientX
  startAngle=angle/radians
  turn.setPointerCapture(pointer)
  rotateTo(startAngle)
})
turn.addEventListener('pointermove',e=>{
  if(pointer!==e.pointerId)return
  rotateTo(startAngle+(e.clientX-origin)*128/turn.offsetWidth)
})
function endTurn(e){
  if(e.pointerId!==pointer)return
  pointer=null
  holdUntil=clock+1.35
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])turn.addEventListener(event,endTurn)
turn.addEventListener('keydown',e=>{
  const step={ArrowLeft:-6,ArrowRight:6,ArrowUp:6,ArrowDown:-6}[e.key]
  const limit={Home:-46,End:46,Enter:0}[e.key]
  if(step===undefined&&limit===undefined)return
  e.preventDefault()
  e.stopPropagation()
  rotateTo(limit??((clock<holdUntil||paused?manual:angle/radians)+step))
})
turn.addEventListener('dblclick',()=>rotateTo(0))

function prepare(i){
  return cache[i]||(cache[i]=sculpture(i))
}
function redraw(){
  if(!frame) frame=requestAnimationFrame(draw)
}
function activate(i){
  const arriving=active>=0&&!paused
  active=i
  links.forEach((a,n)=>{
    if(n===i)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
    sections[n].classList.toggle('arriving',arriving&&n===i)
  })
  cue.href=i===links.length-1?'#intro':links[i+1].hash
  cue.style.visibility=i===links.length-1?'hidden':'visible'
}
// The vertical anchors stay in the document for native scrolling and deep
// links. Each visible layer moves the same distance on the horizontal axis.
const partner=$('#partner'),sideBase=$('#side-base'),sideCloud=$('#side-cloud')
let sideId=-1,sidePaint,wasSliding=false,direct=null
const copies=sections.map(section=>section.querySelector('.copy'))
function slidePose(d){
  return 'translate3d('+(d*innerWidth)+'px,0,0)'
}
function layoutSlides(first,next,fraction){
  const leaving=slidePose(-fraction),entering=slidePose(1-fraction)
  for(let i=0;i<sections.length;i++){
    const card=sections[i],visible=i===first||i===next
    card.style.opacity=visible?1:0
    card.style.pointerEvents=i===active?'':'none'
    if(!visible)continue
    const baseline=direct?(i===direct.from?direct.startY:centers[i].start):
      centers[i].start+(i===first?centers[i].extra:0)
    copies[i].style.transform='translateY('+(window.scrollY-baseline)+'px) '+(i===first?leaving:entering)
  }
  turn.style.visibility='hidden'
  const offset=i=>direct?(i===direct.from?direct.startY-centers[i].start:0):(i===first?centers[i].extra:0)
  scene.style.marginTop=stacked.matches?-offset(first)+'px':'0px'
  partner.style.marginTop=stacked.matches?-offset(next)+'px':'0px'
  partner.classList.toggle('compact',sections[next].querySelector('.details')!==null)
  base.style.transform=cloud.style.transform=leaving
  sideBase.style.transform=sideCloud.style.transform=entering
  partner.hidden=next===projectSlide
  wasSliding=true
}
function restoreSections(){
  partner.hidden=true
  turn.style.visibility=''
  cloud.style.transform='none'
  for(const section of sections)section.style.pointerEvents=''
  wasSliding=false
  scrollState()
}
function drawPartner(index){
  if(!sidePaint)sidePaint=painter(sideCloud)
  if(sideId!==index||sideCloud.width!==cloud.width){
    sideId=index
    sideCloud.width=cloud.width
    sideCloud.height=cloud.height
    stage(scaleCanvas(sideBase,900,640,scale),sections[index].dataset.plate)
  }
  sidePaint(arrival)
}

// Vertical scrolling, horizontal trackpads and phone swipes share the same links.
function stepSection(step){
  if(direct||active+step<0||active+step>=links.length)return
  links[active+step].click()
}
let swipe=null,wheelDistance=0,lastWheel=0,wheelUsed=false
for(const page of sections){
  page.addEventListener('touchstart',e=>{
    const touch=e.touches[0]
    swipe=e.touches.length===1&&!e.target?.closest('#turn')?{x:touch.clientX,y:touch.clientY}:null
  },{passive:true})
  page.addEventListener('touchcancel',()=>{swipe=null})
  page.addEventListener('touchend',e=>{
    if(!swipe)return
    const finger=e.changedTouches[0]
    const dx=swipe.x-finger.clientX,dy=swipe.y-finger.clientY
    swipe=null
    if(Math.abs(dx)>42&&Math.abs(dx)>1.5*Math.abs(dy))stepSection(Math.sign(dx))
  },{passive:true})
  page.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||active<0)return
    const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY)
    if(!horizontal&&!e.cancelable)return
    const delta=horizontal?e.deltaX:e.deltaY
    if(!delta)return
    const step=Math.sign(delta),here=centers[active]
    // Tall pages can still be read in full before advancing.
    if(!horizontal&&here.extra>0&&!direct){
      const offset=window.scrollY-here.start
      if(step>0?offset<here.extra-1:offset>1)return
    }
    if(e.cancelable)e.preventDefault()
    if(e.timeStamp-lastWheel>170){
      wheelDistance=0;wheelUsed=false
    }
    lastWheel=e.timeStamp
    if(wheelUsed||direct)return
    wheelDistance+=delta*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
    if(Math.abs(wheelDistance)>=32){
      stepSection(step)
      wheelUsed=true
    }
  },{passive:false})
}
sideCloud.addEventListener('webglcontextlost',e=>e.preventDefault())
sideCloud.addEventListener('webglcontextrestored',()=>{sidePaint=null;sideId=-1;redraw()})


function scrollState(){
  const y=window.scrollY
  let i=0
  while(i<centers.length-1&&y>centers[i+1].start)i++
  const now=centers[i]
  scrollOffset=Math.min(Math.max(0,y-now.start),now.extra)
  pos=i
  if(i<centers.length-1)pos+=clamp((y-now.start-now.extra)/(centers[i+1].start-now.start-now.extra))
  const next=Math.round(pos)
  if(Math.abs(pos-next)<.002)pos=next
  if(i!==next)scrollOffset=0
  if(direct&&next!==direct.to)direct=null
  if(next!==active)activate(next)
  if(travel===-1||paused)travel=pos
  if(wasSliding){redraw();return}
  scene.style.marginTop=(stacked.matches?-scrollOffset:0)+'px'
  for(let n=0;n<sections.length;n++){
    const delta=Math.abs(n-pos)
    sections[n].style.opacity=clamp(1-(delta-.05)*(stacked.matches?4.8:2.7))
    copies[n].style.transform='none'
  }
  redraw()
}
function scaleCanvas(canvas,w,h,ratio){
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  const ctx=canvas.getContext('2d')
  ctx.setTransform(ratio,0,0,ratio,0,0)
  return ctx
}
function resize(){
  let w=innerWidth,h=innerHeight,pr=Math.min(2,devicePixelRatio||1)
  centers=sections.map(el=>({start:el.offsetTop,extra:Math.max(0,el.offsetHeight-h)}))
  const r=scene.getBoundingClientRect()
  const x=r.x+r.width/2,y=r.y+r.height/2+scrollOffset
  route.measure()
  ambience.resize(w,h,stacked.matches)
  room(scaleCanvas(roomCanvas,w,h,pr),w,h,x,y,r.width/900)
  dirty=true;sideId=-1
  active=-1;scrollState()
}
function draw(ts){
  frame=0
  const scrollElapsed=(ts-prev)/1000
  const elapsed=Math.min(.06,scrollElapsed)
  if(!paused&&!direct&&travel===pos&&ts-prev<15){redraw();return}
  prev=ts
  if(!paused)clock+=elapsed
  if(!boot)boot=ts
  const intro=paused?0:Math.max(0,1-(ts-boot)/950)**2
  // Smooth continuous scrolling without zooming, tilting or dispersing the models.
  if(paused||scrollElapsed>.8||Math.abs(travel-pos)<.002)travel=pos
  else travel+=(pos-travel)*(1-Math.exp(-scrollElapsed*15))
  let first=Math.floor(travel),second=first+1,mix=travel-first
  if(direct){
    const t=clamp((ts-direct.start)/420)
    const f=t*t*t*(10+t*(6*t-15))
    first=Math.min(direct.from,direct.to)
    second=Math.max(direct.from,direct.to)
    mix=direct.from<direct.to?f:1-f
    travel=first+(second-first)*mix
    if(paused||t===1){
      direct=null
      travel=pos
      first=active
      mix=0
    }
  }
  const sliding=!paused&&(direct!==null||(mix>0&&mix<1))
  const current=sliding?first:paused?active:Math.round(travel)
  if(!sliding&&wasSliding)restoreSections()
  scene.style.visibility=current===projectSlide?'hidden':'visible'
  if(dirty||sceneId!==current){
    sceneId=current;dirty=false
    scene.classList.toggle('compact',sections[current].querySelector('.details')!==null)
    const w=scene.offsetWidth
    scale=clamp(w/900*Math.max(1.6,devicePixelRatio||1),1,2.5)
    const ctx=scaleCanvas(base,900,640,scale)
    if(current!==projectSlide)stage(ctx,sections[current].dataset.plate)
    if(cloud.width!==Math.round(900*scale)){
      cloud.width=Math.round(900*scale)
      cloud.height=Math.round(640*scale)
    }
  }
  if(paused){mx=0;my=0}
  else{mx+=(wx-mx)*.07;my+=(wy-my)*.07}
  if(!sliding){
    base.style.opacity=1
    base.style.transform='none'
  }
  route.draw(clock,paused?active:travel,paused)
  ambience.draw(clock,travel,0,mx,my,paused)
  cursor.energy=paused||pointer!==null?0:cursor.energy*.8+pulse*.2
  pulse*=.94
  const held=pointer!==null||clock<holdUntil
  const target=held?manual*radians:.31*Math.sin(clock*.79)+.1*mx
  angle=paused?manual*radians:angle+(target-angle)*(1-Math.exp(-elapsed*(held?24:3.5)))
  const time=paused?0:clock
  if(current===projectSlide||sliding&&second===projectSlide)paintProjects(time,paused)
  if(current!==projectSlide){
    const id=modelFor[current]
    project(points,prepare(id),id,time,mx,my,intro,0,sliding?null:cursor,angle)
    render(points)
  }
  if(sliding){
    layoutSlides(first,second,mix)
    if(second!==projectSlide){
      const id=modelFor[second]
      project(arrival,prepare(id),id,time,mx,my,0,0,null,angle)
      drawPartner(second)
    }
  }
  if(window.portfolioIntro?.waiting){
    window.portfolioIntro.ready()
    return
  }
  if(!paused&&!document.hidden)redraw()
}
function motionSetting(value){
  if(value&&!paused)rotateTo(angle/radians)
  paused=value
  document.body.classList.toggle('paused',paused)
  const label=(paused?'Play':'Pause')+' animation'
  motion.title=label;motion.setAttribute('aria-label',label)
  motion.querySelector('path').setAttribute('d',paused?'M6 4 19 12 6 20Z':'M8 5v14M16 5v14')
  redraw()
}
motion.addEventListener('click',()=>motionSetting(!paused))
prefersStill.addEventListener('change',e=>motionSetting(e.matches))
addEventListener('pointermove',e=>{
  if(pointer!==null)return
  if(e.pointerType!=='mouse')return
  const rect=scene.getBoundingClientRect()
  cursor.x=900*(e.clientX-rect.left)/rect.width
  cursor.y=640*(e.clientY-rect.top)/rect.height
  pulse=1
  wx=clamp((e.clientX/innerWidth-.55)*2,-1,1);wy=2*e.clientY/innerHeight-1
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>{wx=wy=0})
// A long jump via the timeline uses a single slide, skipping intermediate stops.
addEventListener('click',e=>{
  const link=e.target?.closest?.('a[href^="#"]')
  if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  const target=sections.findIndex(section=>'#'+section.id===link.hash)
  if(target<0||target===active||active<0)return
  e.preventDefault()
  direct=paused?null:{from:active,to:target,start:performance.now(),startY:window.scrollY}
  if(location.hash!==link.hash)history.pushState(null,'',link.hash)
  window.scrollTo({top:centers[target].start,behavior:'instant'})
  scrollState()
})
addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1}[e.key]
  if(!step)return
  if((e.key==='ArrowUp'||e.key==='ArrowDown')&&centers[active].extra>0)return
  e.preventDefault()
  const n=clamp(active+step,0,links.length-1)
  if(!direct&&n!==active)links[n].click()
})
addEventListener('scroll',scrollState,{passive:true})
addEventListener('resize',resize)
document.addEventListener('visibilitychange',redraw)
cloud.addEventListener('webglcontextlost',e=>e.preventDefault())
cloud.addEventListener('webglcontextrestored',()=>{render=painter(cloud);dirty=true;redraw()})
try{ render=painter(cloud) }
catch(error){
  // Shader compilation can be unavailable on older hardware.
  const alt=document.createElement('canvas')
  cloud.replaceWith(alt)
  cloud=alt
  render=software(cloud)
}
addEventListener('portfolio-enter',()=>{
  boot=0
  pulse=0
  redraw()
})
if(['#nexcart','#hospital','#saisri'].includes(window.location?.hash)){
  history.replaceState(null,'','#projects')
  sections[projectSlide].scrollIntoView({behavior:'instant'})
}
motionSetting(paused)
resize()
document.fonts.load('900 100px Archivo').then(resize)
document.fonts.ready.then(resize)
window.addEventListener('load',resize)
const idle=window.requestIdleCallback||((task)=>setTimeout(task,150))
function precompute(i){
  if(i<views.length)idle(()=>{prepare(i);precompute(i+1)})
}
precompute(1)
