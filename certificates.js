// Keep each credential as an ordinary PDF link if native dialogs aren't available.
;(()=>{
  const viewer=document.querySelector('#cert-viewer')
  if(!viewer?.showModal)return
  const rows=Array.from(document.querySelectorAll('.credential'))
  const strip=viewer.querySelector('.cert-strip')
  const title=viewer.querySelector('#cert-name'),countLabel=viewer.querySelector('#cert-count')
  const file=viewer.querySelector('#cert-pdf')
  const next=viewer.querySelector('#cert-next'),prev=viewer.querySelector('#cert-prev')
  let current=0,origin=null
  function select(index,animate=true){
    current=Math.min(rows.length-1,Math.max(0,index))
    const row=rows[current]
    strip.classList.toggle('moving',animate)
    strip.style.transform='translateX('+(-100*current)+'%)'
    title.textContent=row.dataset.name
    countLabel.textContent=(current+1)+' / '+rows.length
    file.href=row.href
    prev.disabled=current===0
    next.disabled=current===rows.length-1
    Array.from(strip.children).forEach((image,i)=>image.setAttribute('aria-hidden',i!==current))
  }
  function openAt(index){
    if(!strip.children.length){
      for(const row of rows){
        const image=new Image()
        image.alt=row.dataset.name+' certificate'
        image.src=row.href.replace(/\.pdf$/,'.jpg')
        image.draggable=false
        strip.append(image)
      }
    }
    select(index,false)
    viewer.showModal()
  }
  rows.forEach((row,index)=>{
    row.setAttribute('aria-haspopup','dialog')
    row.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
      e.preventDefault()
      openAt(index)
    })
  })
  viewer.querySelector('#cert-close').addEventListener('click',()=>viewer.close())
  next.addEventListener('click',()=>select(current+1))
  prev.addEventListener('click',()=>select(current-1))
  viewer.addEventListener('keydown',e=>{
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return
    e.preventDefault()
    e.stopPropagation()
    select(current+(e.key==='ArrowRight'?1:-1))
  })
  viewer.addEventListener('click',e=>{
    if(e.target!==viewer)return
    const r=viewer.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()
  })
  strip.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null},{passive:true})
  strip.addEventListener('touchcancel',()=>{origin=null})
  strip.addEventListener('touchend',e=>{
    if(!origin)return
    const end=e.changedTouches[0],dx=origin.clientX-end.clientX
    if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(origin.clientY-end.clientY)*1.5)select(current+Math.sign(dx))
    origin=null
  },{passive:true})
})()
