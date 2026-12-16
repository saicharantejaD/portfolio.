// Scenery and engraved turntable in local, 900 × 640 stage coordinates.
const tau = Math.PI*2, mint = '#60ffe1'
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x))
function randomSource(seed) {
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function gradient(g,...steps){
  steps.forEach(([p,c])=>g.addColorStop(p,c))
  return g
}
function line(c,x,y,u,v,col,w=1) {
  c.strokeStyle=col;c.lineWidth=w
  c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.stroke()
}
function room(c,w,h,x,y,scale){
  c.fillStyle='#07080a';c.fillRect(0,0,w,h)
  const rx=scale*317,ry=scale*214
  c.save()
  c.translate(x,y)
  c.fillStyle=gradient(c.createRadialGradient(0,0,0,0,0,scale*606),[0,'#112324'],[.64,'#0c1215'],[1,'#08090b'])
  c.fillRect(-x,-y,w,h)
  const grid='#a2c5d424'
  for(let i=-3;i<=3;i++){
    let u=rx*i/3
    line(c,u,-ry,u,ry,grid)
    for(let j of [-1,1])line(c,u,j*ry,u*8,j*ry*8,grid)
  }
  for(let j=-2;j<=2;j++){
    let v=ry*j/2
    line(c,-rx,v,rx,v,grid)
    for(let i of [-1,1])line(c,i*rx,v,i*rx*8,v*8,grid)
  }
  for(let i=1;i<=6;i++){
    const t=1/(1-i*.14)
    c.strokeStyle=grid;c.lineWidth=1
    c.strokeRect(-rx*t,-ry*t,rx*t*2,ry*t*2)
  }
  c.restore()
  c.fillStyle=gradient(c.createLinearGradient(0,0,0,h),[0,'#060709f9'],[.2,'#07080a0c'],[.69,'#07080a00'],[.91,'#07080abd'],[1,'#07080aff'])
  c.fillRect(0,0,w,h)
  if(w>800 && w>h*.95){
    c.fillStyle=gradient(c.createLinearGradient(0,0,w,0),[0,'#08090bf2'],[.19,'#08090bee'],[.45,'#08090b11'],[.86,'#08090b00'],[1,'#08090b7a'])
    c.fillRect(0,0,w,h)
  }
  const rnd=randomSource(8091)
  for(let i=12;i<w;i+=26)
    for(let j=13;j<h;j+=26){
      c.fillStyle='rgba(218,240,249,'+(.044+rnd()*.085)+')'
      c.fillRect(i,j,1.3,1.3)
    }
}
function stage(c,caption){
  c.save(); c.translate(450,466)
  const rx=421,ry=82,thick=33
  function ellipse(x,y,rx,ry,paint,stroke=0,start=0,end=tau){
    c.beginPath();c.ellipse(x,y,rx,ry,0,start,end)
    if(stroke){c.lineWidth=stroke;c.strokeStyle=paint;c.stroke()}else{c.fillStyle=paint;c.fill()}
  }
  c.save();c.translate(0,65);c.scale(1,.22)
  c.fillStyle=gradient(c.createRadialGradient(0,0,0,0,0,445),[0,'#0d786677'],[.85,'#0d423b44'],[1,'#09151800'])
  c.fillRect(-450,-450,900,900);c.restore()
  const metal=gradient(c.createLinearGradient(-rx,0,rx,0),[0,'#50575c'],[.018,'#292c31'],[.08,'#15191c'],[.21,'#33373c'],[.33,'#25292e'],[.49,'#13171b'],[.73,'#0f1216'],[.89,'#22282e'],[.97,'#151b20'],[1,'#4c5055'])
  c.beginPath()
  c.ellipse(0,thick,rx,ry,0,0,Math.PI)
  c.lineTo(-rx,0);c.lineTo(rx,0);c.fillStyle=metal;c.fill()
  for(let i=1;i<=thick;i+=2)
    ellipse(0,i,rx,ry,i%4===1?'#ffffff0b':'#00000024',.54,0,Math.PI)
  ellipse(0,thick,rx,ry,'#66757c66',.9,0,Math.PI)
  ellipse(0,thick-7,rx,ry,'#05090b',3.6,0,Math.PI)
  const aqua=gradient(c.createLinearGradient(-rx,0,rx,0),[0,'#20594d'],[.18,mint],[.54,'#acfff0'],[.84,mint],[1,'#20594d'])
  c.save();c.shadowBlur=10;c.shadowColor='#1dffcf'
  ellipse(0,thick-7,rx,ry,aqua,1.55,0,Math.PI)
  c.restore()
  ellipse(0,0,rx,ry,gradient(c.createLinearGradient(0,-ry,0,ry),[0,'#121719'],[.3,'#272e31'],[1,'#101315']))
  ellipse(0,0,rx,ry,'#92999d',1.15)
  ellipse(0,0,rx-7,ry-2,'#ffffff1d',.9)
  const r=randomSource(8990)
  for(let i=0;i<14000;i++){
    const a=r()*tau,s=Math.sqrt(r())
    c.fillStyle=i%2?'#ffffff10':'#00000026'
    c.fillRect(Math.cos(a)*rx*s,Math.sin(a)*ry*s,1.5,.55)
  }
  for(let i=0;i<180;i++){
    const a=i*tau/180
    const t=i%5===0?.947:.96
    line(c,rx*.974*Math.cos(a),ry*.974*Math.sin(a),rx*t*Math.cos(a),ry*t*Math.sin(a),'#d3e4eb59',.68)
  }
  ellipse(0,-4,330,62,'#ffffff14',.8)
  ellipse(0,-4,258,49,'#090e10')
  ellipse(0,-4,258,49,'#93ffe060',1)
  c.save()
  c.translate(0,-4);c.scale(1,.19)
  c.fillStyle=gradient(c.createRadialGradient(0,0,0,0,0,300),[0,'#ffffff55'],[.62,'#45ffdb33'],[1,'#43fed900'])
  c.fillRect(-301,-301,602,602)
  c.restore()
  // Lay out individual glyphs on an arc. Sweep each outline back to form its bevel and side walls.
  c.font='900 100px Archivo, sans-serif'
  c.textAlign='center'
  let chars=[...caption],widths=chars.map(x=>c.measureText(x).width+(caption.length>16?(x===' '?21:5):3))
  let len=widths.reduce((a,b)=>a+b,0)
  let sc=Math.min(1.03,(caption.length>16?678:648)/len)
  let sy=caption.length>16?.78:Math.min(1.1,sc*1.17)
  let p=-len*sc/2
  let letters=chars.map((ch,i)=>{
    let x=p+widths[i]*sc/2;p+=widths[i]*sc
    return {ch,x,y:69-39*(x/340)**2}
  }).sort((a,b)=>Math.abs(a.x)-Math.abs(b.x))
  for(let {ch,x,y} of letters){
    c.save();c.translate(x,y)
    c.transform(sc,-.00072*x*sc,0,sy,0,0)
    for(let j=20;j>=0;j--){
      let v=j/20
      let a=-x*(caption.length>16?.032:.053)*v/sc,b=-6*v/sy
      c.fillStyle=j===0?gradient(c.createLinearGradient(0,-74,0,0),[0,'#fff'],[.73,'#eff1f2'],[1,'#c4cdd0']):j===1?'#a2a9ad':j>18?'#696e71':gradient(c.createLinearGradient(0,-75,0,0),[0,'#959a9e'],[.12,'#4b5359'],[1,'#1d242a'])
      c.fillText(ch,a,b)
    }
    c.restore()
  }
  c.restore()
}
