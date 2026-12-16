// The background runs on the scene clock so pausing the portrait also stops
// the star field, parallax and wave. Cap its pixel density on large displays.
function makeAmbience(canvas){
  const ctx=canvas.getContext('2d')
  let w,h,mobile,last=-1
  const random=randomSource(410)
  const sky=Array.from({length:300},()=>({
    x:random(),y:random(),phase:random()*tau,depth:random()*.82+.18
  }))
  function resize(width,height,small){
    w=width;h=height;mobile=small;last=-1
    const scale=Math.min(1.6,devicePixelRatio||1,1800/w)
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
    ctx.setTransform(scale,0,0,scale,0,0)
  }
  function draw(time,position,energy,mx,my,still){
    if(!still&&last>=0&&time-last<.031&&energy===0)return
    last=time
    ctx.clearRect(0,0,w,h)
    const shift=position*.86,t=time*.42
    const hoverX=mx*22,hoverY=my*12
    const stars=mobile?115:Math.min(300,Math.floor(w/5))
    for(let i=0;i<stars;i++){
      const star=sky[i],z=star.depth
      const x=(w+40)*star.x-20+hoverX*z+Math.sin(t+star.phase)*12
      const y=(((star.y-(time*.012+position*.047)*z)%1+1)%1)*(h+80)-40+hoverY*z
      const alpha=(.30+.19*Math.sin(star.phase+time*1.1))*(mobile&&y>h*.51?.44:1)
      ctx.fillStyle=i%3?'#8affe7':'#dcffff'
      ctx.globalAlpha=alpha+.12*energy
      const size=.55+z*1.48
      ctx.fillRect(x,y,size,size+z*energy*10)
      if(i%15===1){
        ctx.globalAlpha=alpha*.35
        ctx.fillRect(x-2.5,y+size/2,6.5,.75)
        ctx.fillRect(x+size/2,y-2.5,.75,6.5)
      }
    }
    // A ribbon woven from moving rows of illuminated points.
    const rows=mobile?13:21, step=mobile?6:8
    const band=mobile?.32:.68,amp=Math.min(h,mobile?520:1024)
    const sweep=ctx.createLinearGradient(0,0,w,0)
    if(mobile){
      sweep.addColorStop(0,'#5dffe2')
      sweep.addColorStop(.5,'#1e736f')
      sweep.addColorStop(1,'#74e8ff')
    }else{
      sweep.addColorStop(0,'#39e2cf')
      sweep.addColorStop(.22,'#156361')
      sweep.addColorStop(.46,'#61ffdd')
      sweep.addColorStop(.69,'#17838a')
      sweep.addColorStop(1,'#70deff')
    }
    ctx.fillStyle=sweep
    const drift=(time*16+position*86)%step
    for(let j=0;j<rows;j++){
      const f=j/(rows-1),a=f-.5
      for(let x=-drift;x<=w;x+=step){
        const u=(x-hoverX*.45)/w
        const wave=u*8.4+t+shift
        const bend=Math.sin(wave+a*1.9)*.087+Math.sin(u*4.8-t*.62+shift+a)*.062
        const y=h*(band-(mobile?.04:.35)*u)+amp*(bend+a*.146+.019*Math.sin(2*wave-t*2+f*3.3))+hoverY*f
        const crest=Math.max(0,Math.cos(u*10+t*2+shift+f*.9))**5
        const weight=(.44+.56*Math.cos(a*Math.PI))*(.35+crest*.39+energy*.16)
        const quiet=mobile?.83:.34+.66*clamp((u-.23)*6)
        ctx.globalAlpha=weight*quiet
        const r=1.48+crest*.88+energy*.48
        ctx.fillRect(x,y,r,r)
      }
    }
    ctx.globalAlpha=1
  }
  return {resize,draw}
}

// Keep the pointer itself native so its position is always exact.
function attachHalo(el){
  const fine=matchMedia('(any-hover:hover) and (any-pointer:fine)')
  function hide(){el.hidden=true}
  addEventListener('pointermove',event=>{
    if(!fine.matches||event.pointerType!=='mouse'||document.body.classList.contains('paused')){
      hide()
      return
    }
    el.hidden=false
    el.style.transform='translate3d('+event.clientX+'px,'+event.clientY+'px,0)'
    el.classList.toggle('hot',Boolean(event.target.closest('a,button,#turn')))
  },{passive:true})
  addEventListener('pointerdown',()=>el.classList.add('pressed'),{passive:true})
  addEventListener('pointerup',()=>el.classList.remove('pressed'),{passive:true})
  document.documentElement.addEventListener('pointerleave',hide)
  addEventListener('blur',hide)
  fine.addEventListener('change',hide)
}
