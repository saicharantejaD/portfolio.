// Reproducible point sampling for the sculptures. A negative intensity selects the accent light.
const count=64000
function sculpture(id){
  if(id===0)return portrait()
  let rnd=randomSource(938+id), pts=[]
  const cos=Math.cos,sin=Math.sin
  function point(x,y,z,v=1,j=.75){
    const d=()=>j*(rnd()-.5)
    pts.push([x+d(),y+d(),z+d(),v*(.32+.68*rnd())])
  }
  function repeat(n,f){for(let i=0;i<n;i++)f(rnd(),rnd(),rnd())}
  function stroke(a,b,weight=1,r=1,density=4){
    const [x,y,z]=a,[u,v,w]=b
    repeat(density*Math.hypot(u-x,v-y,w-z), (t,p,q)=>{
      point(x+t*(u-x),y+t*(v-y),z+t*(w-z),weight,r)
    })
  }
  function path(ps,weight=1,r=1,density=4){
    ps.slice(1).forEach((p,i)=>stroke(ps[i],p,weight,r,density))
  }
  function ring(x,y,z,rx,ry,rz,v=1,r=1,n=1800){
    repeat(n,a=>point(x+cos(a*tau)*rx,y+sin(a*tau)*ry,z+sin(a*tau)*rz,v,r))
  }
  function laptop(){
    // Screen, bezel, hinge
    const screen=(x,y,d=0)=>[x+6,y+58,-132+.2*y+d]
    const border=(w,h,y)=>[[-w,y],[w,y],[w,y+h],[-w,y+h],[-w,y]].map(([a,b])=>screen(a,b))
    path(border(207,265,-211),1.2,1.7,6)
    path(border(196,238,-200),.92,1.1,3)
    repeat(13500,(s,t)=>{
      let x=(s-.5)*414,y=t*265-211
      const edge=Math.abs(x)>196||y<-200||y>38
      point(...screen(x,y),edge?1:.13)
    })
    repeat(2200,(s,t)=>point(...screen(-208,s*265-211,-t*8),.84))
    repeat(2100,(s,t)=>point(...screen(s*414-207,-211,-t*8),.75))
    // Code mark
    for(let i of [-1,1]){
      path([screen(i*52,-128,3),screen(i*108,-82,3),screen(i*52,-36,3)],-1.5,14,22)
    }
    stroke(screen(22,-151,3),screen(-22,-13,3),-1.5,14,25)
    // Palm rest
    const top=(x,z,y=10)=>[x+6,y+102,z]
    const square=(x,z,w,h,y)=>[top(x,z,y),top(x+w,z,y),top(x+w,z+h,y),top(x,z+h,y),top(x,z,y)]
    path(square(-208,-129,416,267),1.4,2,5)
    repeat(24000,(s,t)=>{
      let x=(s-.5)*416,z=t*267-129
      let key=Math.abs(x)<189 && z<41 && z>-111
      let pad=Math.abs(x)<70 && z>50 && z<126
      if(!key)point(...top(x,z),pad?.46:.95)
    })
    path(square(-70,50,140,76),1,1,3)
    for(let i=0;i<6;i++)for(let j=0;j<15;j++){
      if(i===5&&j>4&&j<10)continue
      let x=-186+j*25,z=-109+i*25,w=i===5&&j===4?146:21
      path(square(x,z,w,20,7),.92,1,.98)
      repeat(20,(s,t)=>point(...top(x+s*w,z+t*20,6),.5))
    }
    repeat(4800,(s,t)=>point(...top(s*416-208,138,10+10*t),.85))
    repeat(2900,(s,t)=>point(...top(-208,-129+s*267,10+10*t),1))
    stroke(top(-208,138,20),top(208,138,20),-1.2,1.5,4)
  }
  function cart(){
    const corner=(x,y,z)=>[x+27,y-34,z]
    for(let k of [-1,1]){
      const side=(x,y)=>corner(x,y,k*(74-.13*y))
      path([side(-234,-133),side(-172,-133),side(-100,104),side(146,104)],1.1,8,18)
      path([side(-152,-72),side(178,-72),side(138,61),side(-114,61)],1.2,5,13)
      for(let j=1;j<10;j++)stroke(side(-152+j*33,-72),side(-114+j*25.2,61),.9,3,5)
      for(let j=1;j<4;j++)stroke(side(-152+9.5*j,-72+j*33),side(178-10*j,-72+j*33),1,3,6)
      for(let x of [-61,106]){
        ring(x+27,107,k*61,29,29,0,-1.5,9,2900)
        ring(x+27,107,k*61,7,7,0,1,7,780)
      }
    }
    for(let [x,y] of [[-234,-133],[-152,-72],[178,-72],[138,61],[-114,61]])
      stroke(corner(x,y,74-.13*y),corner(x,y,-74+.13*y),x===-234?-1.25:1,6,13)
    for(let j=1;j<6;j++)stroke(corner(178,-72,j*27-81),corner(138,61,j*22-66),1,3,6)
    repeat(8000,(s,t)=>point(...corner(252*s-114,61,132*t-66),.7))
  }
  function clinic(){
    let shape=[[-58,-168],[58,-168],[58,-58],[168,-58],[168,58],[58,58],[58,168],[-58,168],[-58,58],[-168,58],[-168,-58],[-58,-58],[-58,-168]]
    for(let z of [-39,39])path(shape.map(([x,y])=>[x,y,z]),1.3,2,5)
    repeat(39000,(s,t)=>{
      let x=s*336-168,y=t*336-168
      if(Math.abs(x)<58||Math.abs(y)<58)point(x,y,39,.76)
    })
    shape.slice(1).forEach(([x,y],i)=>{
      let [a,b]=shape[i]
      repeat(1700,(u,v)=>point(a+(x-a)*u,b+(y-b)*u,v*78-39,.6))
    })
    path([[-183,3],[-89,3],[-60,-24],[-26,34],[10,-82],[38,64],[70,3],[191,3]].map(([x,y])=>[x,y,55]),-1.5,9,23)
  }
  function metal(){
    for(let [x,y] of [[-86,68],[86,68],[0,-81]]){
      for(let z of [-134,134]){
        ring(x,y,z,83,83,0,1.2,2,2600)
        ring(x,y,z,64,64,0,-1,2,1800)
      }
      repeat(6800,(s,t)=>{
        let a=tau*s, r=64+19*t
        point(x+cos(a)*r,y+sin(a)*r,134,1.2)
      })
      repeat(13200,(s,t)=>{
        let a=tau*s
        let b=.2+.65*Math.pow(Math.abs(cos(a-.67)),6)
        point(x+cos(a)*83,y+sin(a)*83,t*268-134,b)
      })
    }
  }
  function education(){
    let diamond=[[0,-104,-202],[224,-104,0],[0,-104,202],[-224,-104,0],[0,-104,-202]]
    path(diamond,1.4,4,12)
    repeat(19000,(s,t)=>point((s-t)*224,-104,(s+t-1)*202,.92))
    repeat(18000,(s,t)=>{
      let a=tau*s
      point(128*cos(a),-85+t*(191-21*Math.cos(a*2)),128*sin(a),.43+.43*Math.abs(cos(a)))
    })
    repeat(3900,s=>point(128*cos(tau*s),106-21*cos(tau*s*2),128*sin(tau*s),1.2,3))
    path([[0,-107,0],[196,-107,25],[196,50,25]],-1.5,6,14)
    repeat(4000,(s,t,u)=>point(196+cos(tau*t)*s*16*u,50+s*70,25+sin(tau*t)*s*16*u,-1.3))
  }
  function badge(){
    repeat(29800,(s,t)=>{
      let a=tau*s, r=138+9*cos(a*16)
      point(cos(a)*r, sin(a)*r-40,50*t,.95)
    })
    ring(0,-40,50,114,114,0,1.2,3,4600)
    repeat(15000,(s,t)=>point(136*Math.sqrt(t)*cos(tau*s),136*Math.sqrt(t)*sin(tau*s)-40,50,.45))
    path([[-65,-40,62],[-18,8,62],[74,-85,62]],-1.55,17,40)
    for(let i of [-1,1])
      repeat(9900,(s,t)=>point(i*(31+51*s+t*87),52+130*s-38*(1-Math.abs(2*t-1)),10,.98))
  }
  function mail(){
    for(let z of [-11,11])path([[-201,-129,z],[201,-129,z],[201,129,z],[-201,129,z],[-201,-129,z]],1.1,4,6)
    repeat(33000,(s,t)=>{
      const x=402*s-201,y=258*t-129
      point(x,y,11,(y<39-.8*Math.abs(x))?.74:.45)
    })
    for(let k of [-1,1])stroke([k*201,129,13],[k*51,-5,13],1.1,3,10)
    path([[-201,-129,18],[0,39,18],[201,-129,18]],-1.25,7,19)
  }
  ;[laptop,cart,clinic,metal,laptop,education,badge,mail][id]()
  const data=new Float32Array(count*4)
  for(let i=0;i<count;i++){
    const p=pts[Math.floor(rnd()*pts.length)]
    // diffuse breakaway points
    let s=i<count*.94?.6:Math.pow(rnd(),3)*144
    data[4*i]=p[0]+s*(rnd()-.5)*2
    data[4*i+1]=p[1]+s*(rnd()-.5)*2
    data[4*i+2]=p[2]+s*(rnd()-.5)*2
    data[4*i+3]=p[3]*(1-.48*s/144)
  }
  return data
}
