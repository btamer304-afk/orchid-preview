;(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const cover=$('.cover')
if(!cover||cover.dataset.ready)return
cover.dataset.ready='true'
const ar=document.documentElement.dir==='rtl',motion=matchMedia('(prefers-reduced-motion: reduce)')
const t=(a,e)=>ar?a:e
const controller=new AbortController(),opts={signal:controller.signal}
window.orchidCleanup?.()
let timer,observer,frame
window.orchidCleanup=()=>{controller.abort();clearTimeout(timer);observer?.disconnect();cancelAnimationFrame(frame)}
const slides=all('.back'),intro=$('.intro'),menu=$('#menu')
const animate=(el,frames,ms)=>{if(el&&!motion.matches)el.animate(frames,{duration:ms,easing:'cubic-bezier(.2,.75,.18,1)'})}
if($('.full')){
 const title=$('h1'),lines=title.textContent.split('\n')
 title.replaceChildren()
 lines.forEach(line=>{
  let span=document.createElement('span'),inner=document.createElement('span')
  inner.textContent=line;span.append(inner);title.append(span)
 })
 if(slides.length>1){
  const arch=document.createElement('button')
  arch.className='arch'
  arch.setAttribute('aria-label',t('عرض الصورة التالية','Show next photograph'))
  arch.innerHTML='<span class="frame"><img alt=""></span><span class="orbit" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="track" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"/></defs><text><textPath href="#track" textLength="282">ORCHID  ·  LANDSCAPE  ·  ORCHID  ·  LANDSCAPE  ·  </textPath></text></svg><b>↗</b></span>'
  intro.append(arch)
  const thumb=arch.querySelector('img'),toggle=document.createElement('button')
  toggle.id='pause';$('.controls').append(toggle)
  let n=0,paused=motion.matches,visible=true
  const line=$('.line i')
  function schedule(){
   clearTimeout(timer)
   toggle.textContent=paused?'▶':'Ⅱ'
   toggle.setAttribute('aria-label',paused?t('تشغيل العرض','Play slideshow'):t('إيقاف العرض','Pause slideshow'))
   line.classList.remove('playing')
   line.style.width=((n+1)/slides.length)*100+'%'
   if(paused||document.hidden||!visible)return
   void line.offsetWidth
   line.classList.add('playing')
   timer=setTimeout(()=>move(1),8000)
  }
  function move(d,manual=false){
   if(manual)paused=true
   slides[n].classList.remove('show')
   n=(n+d+slides.length)%slides.length
   slides[n].classList.add('show')
   thumb.src=slides[(n+1)%slides.length].src
   animate(thumb,[{opacity:.3,transform:'scale(1.14)'},{opacity:1,transform:'scale(1)'}],850)
   $('#current').textContent=String(n+1).padStart(2,'0')
   schedule()
  }
  thumb.src=slides[1].src
  $('#next').onclick=arch.onclick=()=>move(1,true)
  $('#prev').onclick=()=>move(-1,true)
  toggle.onclick=()=>{paused=!paused;schedule()}
  document.addEventListener('visibilitychange',schedule,opts)
  motion.addEventListener('change',()=>{paused=motion.matches;schedule()},opts)
  let start
  cover.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
  cover.addEventListener('touchend',e=>{
   if(!start)return
   let dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1,true)
  })
  function scroll(){
   if(frame)return
   frame=requestAnimationFrame(()=>{
    frame=0
    const inView=scrollY<cover.offsetHeight
    if(visible!==inView){visible=inView;schedule()}
    if(visible)cover.style.setProperty('--drift',motion.matches?'0px':Math.min(scrollY*.12,110)+'px')
   })
  }
  window.addEventListener('scroll',scroll,{...opts,passive:true})
  schedule()
 }else $('.controls').hidden=true
}
menu.onclick=()=>{
 const open=$('#nav').classList.toggle('open')
 menu.setAttribute('aria-expanded',open);menu.textContent=open?'×':'☰'
}
for(const s of all('.service')){
 const change=()=>{
  const image=s.closest('.split').querySelector('.feature')
  if(image.getAttribute('src')===s.dataset.photo)return
  image.src=s.dataset.photo
  animate(image,[{opacity:.45,clipPath:'inset(0 0 15% 0)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],550)
 }
 s.onmouseenter=s.onfocus=change
}
const dialog=$('.gallerySection dialog')
if(dialog){
 const full=dialog.querySelector('img')
 all('.zoom').forEach(b=>b.onclick=()=>{
  full.src=b.firstElementChild.src
  full.alt=b.firstElementChild.alt
  dialog.showModal()
  animate(dialog,[{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'scale(1)'}],420)
 })
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#nav').classList.contains('open')){menu.click();menu.focus()}
},opts)
if(!motion.matches&&'IntersectionObserver' in window){
 observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  observer.unobserve(target)
  animate(target,[{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'translateY(0)'}],740)
 }),{rootMargin:'0px 0px 36px'})
 all('main h2, main .grid>a, main .split>img, main .service,main .summary p,main .zoom').forEach(el=>observer.observe(el))
}
})()
async function mountStudio(){
 const root=document.querySelector('.full')
 if(!root)return
 const arabic=document.documentElement.dir==='rtl',text=(a,b)=>arabic?a:b
 const source=new URL('garden.js',document.currentScript.src).href
 const stage=document.createElement('div')
 stage.className='studio'
 stage.innerHTML='<canvas tabindex="0"></canvas><div class="studioBar"><button class="turnLeft">↶</button><span></span><button class="turnRight">↷</button><button class="lighting"></button></div>'
 const canvas=stage.querySelector('canvas'),light=stage.querySelector('.lighting'),left=stage.querySelector('.turnLeft'),right=stage.querySelector('.turnRight')
 stage.querySelector('span').textContent=text('اسحب للتدوير','Drag to rotate')
 canvas.setAttribute('aria-label',text('تصوّر حديقة ثلاثي الأبعاد، استخدم الأسهم للتدوير','3D garden concept. Rotate with arrow keys'))
 left.setAttribute('aria-label',text('تدوير لليسار','Rotate left'))
 right.setAttribute('aria-label',text('تدوير لليمين','Rotate right'))
 light.textContent=text('☾  مساء','☾  Dusk')
 const switcher=document.createElement('button')
 switcher.className='viewSwitch'
 const marker=document.createElement('span');marker.className='concept'
 marker.textContent=text('تصوّر تصميمي  /  حديقة ثلاثية الأبعاد','CONCEPT STUDY  /  3D GARDEN')
 const rail=root.querySelector('.rail'),intro=root.querySelector('.intro')
 let studio,off=false
 const abort=new AbortController(),previous=window.orchidCleanup
 window.orchidCleanup=()=>{off=true;abort.abort();previous?.()}
 function select(active){
  root.classList.toggle('model',active)
  switcher.textContent=active?text('▧  عرض الصور','▧  Photography'):text('◇  عرض ثلاثي الأبعاد','◇  Explore in 3D')
  switcher.setAttribute('aria-pressed',active)
  const pause=root.querySelector('#pause')
  if(active&&pause?.textContent==='Ⅱ')pause.click()
 }
 try{
  const {createGarden}=await import(source)
  if(off||!root.isConnected)return
  intro.append(stage)
  rail.append(marker,switcher)
  select(true)
  studio=createGarden(canvas,abort.signal)
  switcher.onclick=()=>select(!root.classList.contains('model'))
  left.onclick=()=>studio.rotate(-Math.PI/5)
  right.onclick=()=>studio.rotate(Math.PI/5)
  canvas.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){
    e.preventDefault()
    if(e.key==='Home')studio.reset()
    else studio.rotate(e.key==='ArrowLeft'?-.32:.32)
   }
  }
  let dark=false
  light.onclick=()=>{
   dark=!dark;studio.light(dark);root.classList.toggle('dusk',dark)
   light.textContent=dark?text('☀  نهار','☀  Day'):text('☾  مساء','☾  Dusk')
  }
  stage.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true})
  stage.addEventListener('touchend',e=>e.stopPropagation(),{passive:true})
  canvas.addEventListener('webglcontextlost',()=>{select(false);switcher.remove()})
 }catch(e){
  root.classList.remove('model');stage.remove();marker.remove();switcher.remove();abort.abort()
  console.warn('3D preview unavailable',e.message)
 }
}
mountStudio()
