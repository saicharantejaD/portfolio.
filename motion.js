// Perspective, rotation, and a phase-shifted scatter between chapters.
const views=[[0,0],[-.42,.24],[-.39,.16],[-.56,.34],[.48,.32],[-.17,.43],[-.27,.08],[-.36,.23]]
function project(out,model,id,t,mouseX,mouseY,scatter,offset,cursor=null,rotation=null){
  const [yaw,tilt]=views[id]
  const a=id===0&&rotation!==null?rotation:
    yaw+.15*Math.sin(t*.67)+mouseX*.21+offset*1.13
  const b=tilt+.048*Math.sin(.91*t)+mouseY*.105
  const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
  const drift=(id===0?3:6)*Math.sin(t*1.48)
  for(let i=0;i<out.length/4;i++){
    const n=i*4,x=model[n],y=model[n+1],z=model[n+2]
    const u=ca*x+sa*z,w=ca*z-sa*x
    const v=cb*y+sb*w,d=cb*w-sb*y
    const perspective=1360/(1360-d)
    let dx=0,dy=0,k=1
    if(scatter>0){
      let p=clamp(scatter*1.75-(i%89)/118)
      dx=(i%331-165)*2.4*p
      dy=(i%297-148)*2.4*p
      k=1-p+(i%12===0?.55*p:0)
    }
    if(i>count*.94){
      dx+=Math.sin(t+i*.5)*12;dy+=Math.cos(t+i)*13
    }
    if(cursor&&cursor.energy>.01&&scatter<.1){
      const px=450+u*perspective-cursor.x,py=(id===0?214:230)+v*perspective-cursor.y
      let f=Math.max(0,1-(px*px+py*py)/4800)
      if(f>0){
        f*=f*cursor.energy
        dx+=f*(px*.75+(i%23-11))
        dy+=f*(py*.75+(i%29-14))
      }
    }
    let energy=.86+.14*Math.sin(i*.128+t*2.8)
    out[n]=450+u*perspective+dx
    out[n+1]=(id===0?214:230)+v*perspective+dy+drift
    out[n+2]=model[n+3]*energy*k*clamp(1+d*.001,.55,1.2)
    out[n+3]=(1.04+(i%211)*.003)*perspective*(i%103===0?1.6:1)
  }
}
// A single draw call, with a canvas fallback for devices without WebGL.
function painter(canvas){
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false})
  if(!gl) return software(canvas)
  const program=gl.createProgram()
  function shader(type,src){
    const sh=gl.createShader(type)
    gl.shaderSource(sh,src);gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(program,sh)
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec4 point;
    uniform float scale;
    varying lowp vec4 light;
    void main(){
      gl_Position=vec4(point.x/450.-1.,1.-point.y/320.,0.,1.);
      float diameter=point.w*scale;
      gl_PointSize=max(1.25, diameter*1.48);
      vec3 tint=point.z<0.?vec3(.105,1.,.77):vec3(.89,.964,1.);
      float v=abs(point.z)*min(1.,diameter*1.38);
      light=vec4(tint*v,v);
    }`)
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying lowp vec4 light;
    void main(){
      float r=distance(gl_PointCoord,vec2(.5));
      gl_FragColor=light*(1.-smoothstep(.21,.5,r));
    }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  const index=gl.getAttribLocation(program,'point'),size=gl.getUniformLocation(program,'scale')
  gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,4,gl.FLOAT,false,0,0)
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
  return data=>{
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.uniform1f(size,canvas.width/900)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW)
    gl.drawArrays(gl.POINTS,0,count)
  }
}
function software(canvas,mini=false){
  let c=canvas.getContext('2d'),buf
  return data=>{
    const w=canvas.width,h=canvas.height,sc=mini?1:w/900
    if(!buf||buf.width!==w||buf.height!==h)buf=c.createImageData(w,h)
    const px=buf.data;px.fill(0)
    for(let i=0;i<data.length;i+=4){
      let x=data[i]*sc-(mini?150:0),y=data[i+1]*sc,v=data[i+2],d=Math.max(1,data[i+3]*sc*(mini?1.38:.76))
      let X=Math.round(x-d/2),Y=Math.round(y-d/2),endX=Math.round(x+d/2),endY=Math.round(y+d/2)
      if(X<0||Y<0||endX>=w||endY>=h)continue
      let a=Math.abs(v)*235
      for(let j=Y;j<endY;j++) for(let k=X;k<endX;k++){
        let o=4*(j*w+k)
        px[o]=v<0?35:230;px[o+1]=v<0?255:244;px[o+2]=v<0?205:255;px[o+3]+=a
      }
    }
    c.putImageData(buf,0,0)
  }
}

// Travel between corresponding points in two projected sculptures. Different
// phases peel the edges off first and keep a readable silhouette on arrival.
const stream=new Float32Array(count*3)
{
  const rand=randomSource(213)
  for(let i=0;i<count;i++){
    const a=rand()*tau,r=60+rand()*207
    stream[i*3]=rand()*.36
    stream[i*3+1]=Math.cos(a)*r
    stream[i*3+2]=Math.sin(a)*r*.67
  }
}
function morph(from,to,progress){
  const c=Math.cos(progress*3.8),s=Math.sin(progress*3.8)
  for(let i=0;i<count;i++){
    const n=i*4,j=i*3
    let phase=clamp((progress-stream[j])/.64)
    if(phase===0)continue
    const t=phase*phase*(3-2*phase),u=1-t
    const spread=4*u*t
    const dx=stream[j+1],dy=stream[j+2]
    from[n]=u*from[n]+t*to[n]+(c*dx-s*dy)*spread
    from[n+1]=u*from[n+1]+t*to[n+1]+(s*dx+c*dy)*spread*.8
    const value=u*Math.abs(from[n+2])+t*Math.abs(to[n+2])
    const mintLight=spread>.28&&i%3===0||(t<.5?from[n+2]:to[n+2])<0
    from[n+2]=value*(1-.45*spread)*(mintLight?-1:1)
    from[n+3]=u*from[n+3]+t*to[n+3]+spread*(i%13===0?1.4:0)
  }
}
