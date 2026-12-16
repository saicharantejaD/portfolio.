// The route and its marker share the slide position, including partial swipes.
function makeRoute(canvas,rail,links){
  const c=canvas.getContext('2d')
  const {sin,cos,PI}=Math
  const icons=[
    'M-4 -3L-7 0L-4 3 M4 -3L7 0L4 3 M1.5 -6L-1.5 6',
    'M-6 -6H-1V-1H-6Z M1 -6H6V-1H1Z M-6 1H-1V6H-6Z M1 1H6V6H1Z',
    'M-6 -5H6Q7 -5 7 -4V5H-7V-4Q-7 -5 -6 -5Z M-4 -2L-1 0L-4 2 M1 2H4',
    'M-8 -2L0 -6L8 -2L0 2Z M-5 0V4Q0 7 5 4V0 M8 -2V3',
    'M0 -7A5 5 0 1 0 .01 -7Z M-3 2L-4 7L0 5L4 7L3 2 M-2 -2L-.5 -.5L2 -3.4',
    'M-7 -5H7V5H-7Z M-7 -4L0 1L7 -4'
  ].map(path=>new Path2D(path))
  let width=0,height=0,centres=[],hover=-1,previous=-1,landing=-1,lastTime=-1
  links.forEach((a,i)=>{
    a.addEventListener('pointerenter',()=>{hover=i})
    a.addEventListener('pointerleave',()=>{hover=-1})
  })
  function measure(){
    width=canvas.clientWidth
    height=canvas.clientHeight
    const ratio=Math.min(devicePixelRatio||1,2.5)
    canvas.width=Math.round(width*ratio)
    canvas.height=Math.round(height*ratio)
    c.setTransform(ratio,0,0,ratio,0,0)
    centres=links.map(a=>a.offsetLeft+a.offsetWidth/2)
    previous=-1
  }
  function dot(x,y,r,fill,border=null){
    c.beginPath()
    c.arc(x,y,r,0,2*PI)
    c.fillStyle=fill
    c.fill()
    if(border){c.lineWidth=1.4;c.strokeStyle=border;c.stroke()}
  }
  function pin(x,y,index,amount,time,settle,unit){
    const phase=time*2.9
    const bounce=Math.abs(sin(settle*12))*Math.exp(-settle*4.2)
    const wiggle=sin(settle*22)*Math.exp(-settle*4.4)
    let dx=0,dy=0,rotation=0,scale=1
    // A different idle gesture at each stop.
    switch(index){
      case 0:rotation=.105*sin(phase);dy=-1.4*sin(phase*1.5);break
      case 1:dy=-3.6*Math.max(0,sin(phase));scale=1+.035*cos(phase);break
      case 2:dx=1.8*sin(phase);rotation=.07*sin(phase*2);break
      case 3:rotation=.14*sin(phase*.73);dy=1.5*cos(phase*1.46);break
      case 4:scale=1+.058*sin(phase);rotation=.06*sin(phase*1.6);break
      case 5:dx=2.6*sin(phase*.8);dy=-1.6*cos(phase*1.6);break
    }
    c.save()
    c.translate(x,y)
    c.scale(unit,unit)
    const lift=7-dy+7*bounce
    c.translate(dx+2*wiggle,-lift)
    c.rotate(rotation+.29*wiggle)
    const size=Math.min(scale*(1-amount*.22),(y/unit-lift-1)/31)
    c.scale(size,size)
    c.beginPath()
    c.moveTo(0,0)
    c.bezierCurveTo(-3.5,-4,-13,-10.5,-13,-18)
    c.arc(0,-18,13,PI,2*PI)
    c.bezierCurveTo(13,-10.5,3.5,-4,0,0)
    c.shadowColor='#32f5c95c';c.shadowBlur=10
    c.fillStyle='#63ffdc';c.fill()
    c.shadowBlur=0
    c.translate(0,-18)
    c.strokeStyle='#06201b';c.lineWidth=1.65
    c.lineJoin='round';c.lineCap='round'
    c.stroke(icons[index])
    c.restore()
  }
  function draw(time,position,still=false){
    if(!width||!height)return
    const moving=position!==previous
    if(!moving&&!still&&time-lastTime<.03)return
    if(still)time=0
    const last=centres.length-1,index=Math.round(position)
    if(moving&&Number.isInteger(position)&&previous>=0)landing=time
    const settle=still||landing<0?20:time-landing
    const unit=height/76
    const at=Math.min(last-1,Math.floor(position))
    const x=centres[at]+(centres[at+1]-centres[at])*(position-at)
    // Follow the pin only while navigating, leaving manual rail scrolling intact.
    if(moving&&width>rail.clientWidth+1)rail.scrollLeft=Math.max(0,x-rail.clientWidth/2)
    previous=position;lastTime=time
    const u=sin(PI*(position-at))
    const yAt=p=>{
      const main=sin(PI*p)
      const wave=main*(14+3*sin(p*2.2+time*1.6+position*1.5))
      const ripple=sin(p*PI*2+time*2.2-position*1.45)*3.1
      const jump=still?0:sin((p-position)*6-settle*16)*Math.exp(-settle*4-Math.abs(p-position))*4
      return unit*(51-wave+ripple+jump)
    }
    c.clearRect(0,0,width,height)
    const path=new Path2D()
    path.moveTo(centres[0],yAt(0))
    for(let i=0;i<last;i++){
      const length=centres[i+1]-centres[i]
      const steps=Math.max(28,Math.ceil(length/4))
      for(let k=1;k<=steps;k++)path.lineTo(centres[i]+length*k/steps,yAt(i+k/steps))
    }
    c.lineCap='round';c.lineJoin='round'
    c.setLineDash([3,6]);c.lineDashOffset=-time*6
    c.strokeStyle='#849399';c.lineWidth=1.65;c.stroke(path)
    c.setLineDash([])
    c.save()
    c.beginPath();c.rect(0,0,x,height);c.clip()
    c.strokeStyle='#63ffdc';c.lineWidth=2.1;c.stroke(path)
    c.restore()
    centres.forEach((cx,i)=>{
      const y=yAt(i)
      dot(cx,y,6,'#0a1012',i<=position||i===hover?'#63ffdc':'#839097')
      dot(cx,y,i===hover?4:2.6,i<=position||i===hover?'#63ffdc':'#abb5bc')
    })
    const y=yAt(position)
    if(settle<.65){
      c.globalAlpha=.72*(1-settle/.65)
      dot(x,y,7+settle*18,'transparent','#63ffdc')
      c.globalAlpha=1
    }
    dot(x,y,4.1,'#63ffdc')
    pin(x,y,index,u,time,settle,unit)
  }
  return {measure,draw}
}
