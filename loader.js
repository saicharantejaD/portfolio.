// A point-cloud version of the SK monogram, with independent orbital light trails.
;(()=>{
  const dialog=document.querySelector('#loader')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  if(!dialog?.showModal||reduced.matches||location.hash)return
  const canvas=dialog.querySelector('canvas'),ctx=canvas.getContext('2d')
  if(!ctx)return
  const label=dialog.querySelector('.load-status span'),line=dialog.querySelector('.load-line i')
  const {sin,cos,PI}=Math,turn=PI*2
  const clamp=v=>Math.max(0,Math.min(1,v))
  let seed=123
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const strokes=[
    [[-19,-48],[-70,-48],[-85,-33],[-85,-15],[-70,0],[-33,0],[-19,14],[-19,33],[-34,48],[-88,48]],
    [[17,-49],[17,49]],[[88,-49],[17,13]],[[46,-12],[88,49]]
  ]
  const paths=strokes.map(path=>{
    const arc=[0]
    for(let n=1;n<path.length;n++){
      arc.push(arc[n-1]+Math.hypot(path[n][0]-path[n-1][0],path[n][1]-path[n-1][1]))
    }
    return {path,arc}
  })
  const dots=Array.from({length:8200},(_,i)=>{
    const part=i%10<5?0:i%10<7?1:i%10<9?2:3
    const {path,arc}=paths[part]
    const length=random()*arc[arc.length-1]
    let j=1
    while(arc[j]<length)j++
    const [x,y]=path[j-1],[u,v]=path[j]
    const f=(length-arc[j-1])/(arc[j]-arc[j-1]),d=random()*turn,r=Math.sqrt(random())*9
    const py=y+(v-y)*f+sin(d)*r
    return {x:x+(u-x)*f+cos(d)*r-py*.12,y:py,part,
      angle:random()*turn,r:180+random()*520,delay:random()*.47,
      size:.68+random()*1.6}
  })
  const dust=Array.from({length:980},()=>({
    angle:random()*turn,r:random()**1.65,drift:random(),size:.35+random()*1.38
  }))
  let cx,cy,s,reach
  function size(){
    const w=dialog.clientWidth,h=dialog.clientHeight,ratio=Math.min(devicePixelRatio||1,2)
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    cx=w*.5;cy=h*(h<=510?.335:.38)
    s=Math.min(w*.43,h*(h<=510?.225:.27),241)/213
    reach=Math.hypot(w,h)/s*.62
    ctx.setTransform(ratio*s,0,0,ratio*s,ratio*cx,ratio*cy)
  }
  function arc(radius,color,width,a=0,b=turn){
    ctx.beginPath();ctx.arc(0,0,radius,a,b)
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
  }
  function flare(x,y,r){
    const halo=ctx.createRadialGradient(x,y,0,x,y,r)
    halo.addColorStop(0,'#fff');halo.addColorStop(.12,'#aaffed')
    halo.addColorStop(.32,'#42ffce66');halo.addColorStop(1,'#42ffce00')
    ctx.fillStyle=halo;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  function paint(time,p,exit){
    ctx.clearRect(-reach*2,-reach*2,reach*4,reach*4)
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    const zoom=1+exit**3*4
    ctx.scale(zoom,zoom)
    const glow=ctx.createRadialGradient(0,0,0,0,0,203)
    glow.addColorStop(0,'#22edbd23');glow.addColorStop(.65,'#23e7c70b');glow.addColorStop(1,'#23e7c700')
    ctx.fillStyle=glow;ctx.fillRect(-203,-203,406,406)
    ctx.fillStyle='#aaffee'
    for(const a of dust){
      const theta=a.angle+time*(.1+.34*a.drift)
      const radius=115+((a.r+2-time*.085)%1)*reach
      const x=radius*cos(theta),y=radius*sin(theta)*.79
      ctx.globalAlpha=.1+.39*a.drift
      ctx.fillRect(x,y,a.size,a.size)
    }
    ctx.globalAlpha=1
    // Interrupted radial ticks and a moving progress light.
    arc(174,'#8afeea30',.8)
    arc(144,'#8afeea26',.7)
    ctx.save();ctx.rotate(time*.22)
    for(let i=0;i<144;i++){
      ctx.rotate(turn/144)
      ctx.fillStyle=i%12===0?'#e1fff7ba':'#89e7df5c'
      ctx.fillRect(-.6,182,1.2,i%12===0?11:4)
    }
    ctx.restore()
    const end=p*turn-PI/2
    arc(174,'#63ffdc',1.8,-PI/2,end)
    flare(174*cos(end),174*sin(end),21)
    // Tilt ellipses independently so their paths weave around the mark.
    for(let j=0;j<3;j++){
      const a=time*(1.67+j*.31)+j*turn/3,r=226+j*9
      const sy=.43+.08*sin(time*1.6+j)
      ctx.save()
      ctx.rotate(j*PI/3+time*.28-.38)
      ctx.save()
      ctx.scale(1,sy)
      arc(r,'#90fff32a',1.15)
      for(let k=0;k<50;k++){
        ctx.globalAlpha=(1-k/50)**2
        arc(r,j===1?'#e8fffc':'#5affda',2.35-k/31,a-(k+1)*.042,a-k*.042+.002)
      }
      ctx.restore()
      flare(cos(a)*r,sin(a)*sy*r,16)
      ctx.restore()
    }
    const sweep=clamp((time-2.35)/1.32)
    const spin=turn*sweep*sweep*(3-2*sweep)
    ctx.scale(1+.036*sin(time*4),1+.036*sin(time*4))
    for(let i=0;i<dots.length;i++){
      const d=dots[i],loose=(1-clamp((time-d.delay*2.3)/1.84))**3
      const a=d.angle+loose*2.4+time*.52
      const r=d.r*(loose+exit**2)
      const x=d.x*cos(spin)+sin(spin)*(i%27-13)+r*cos(a),y=d.y+r*sin(a)
      ctx.globalAlpha=(.38+.24*sin(i*7.12+time*4))*(1-loose*.55)
      ctx.fillStyle=i%9===0?'#defffa':d.part===0?'#a1fff4':'#27fbc4'
      ctx.fillRect(x,y,d.size,d.size)
    }
    ctx.restore()
  }
  let start,frame,ready=false,leaving=false,finished=false,finishAt,lastProgress=0
  function release(){
    if(!window.portfolioIntro.waiting)return
    window.portfolioIntro.waiting=false
    window.dispatchEvent(new Event('portfolio-enter'))
  }
  function close(){
    if(finished)return
    finished=true
    cancelAnimationFrame(frame)
    clearTimeout(escapeTimer)
    removeEventListener('resize',size)
    reduced.removeEventListener('change',close)
    dialog.close()
    dialog.remove()
    release()
    delete window.portfolioIntro
  }
  function animate(now){
    if(start===undefined)start=now
    const time=(now-start)/1000
    const p=clamp(time/4.45)
    let progress=Math.min(.96,1-(1-p)**1.25)
    if(ready)progress=Math.min(1,1-(1-p)**1.25,lastProgress+.025)
    progress=Math.max(progress,lastProgress)
    lastProgress=progress
    if(progress===1&&finishAt===undefined)finishAt=now+125
    if(now>=finishAt&&!leaving){
      leaving=true
      dialog.classList.add('leaving')
      release()
    }
    const exit=leaving?clamp((now-finishAt)/520):0
    if(exit===1){close();return}
    label.textContent=Math.floor(progress*100)+'%'
    line.style.transform='scaleX('+progress+')'
    paint(time,progress,exit)
    frame=requestAnimationFrame(animate)
  }
  window.portfolioIntro={waiting:true,ready(){ready=true}}
  const escapeTimer=setTimeout(close,9000)
  dialog.querySelector('button').addEventListener('click',close)
  dialog.addEventListener('cancel',close)
  reduced.addEventListener('change',close)
  addEventListener('resize',size)
  dialog.showModal()
  size()
  frame=requestAnimationFrame(animate)
})()
