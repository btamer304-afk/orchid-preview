const unlock=document.querySelector('#unlock')
unlock.onsubmit=async e=>{
 e.preventDefault()
 const btn=unlock.querySelector('button'),status=unlock.querySelector('p')
 btn.disabled=true;status.textContent='جاري فتح المعاينة…'
 try{
 const raw=await crypto.subtle.importKey('raw',new TextEncoder().encode(document.querySelector('#pass').value.trim()),'PBKDF2',false,['deriveKey'])
 const response=await fetch('./review.txt')
 if(!response.ok)throw Error('download')
 const bytes=Uint8Array.from(atob(await response.text()),c=>c.charCodeAt(0))
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes.slice(0,16),iterations:600000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['decrypt'])
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},key,bytes.slice(28))
 const {pages,images}=JSON.parse(new TextDecoder().decode(plain))
 for(const src in images)images[src]=URL.createObjectURL(new Blob([Uint8Array.from(atob(images[src]),c=>c.charCodeAt(0))],{type:'image/webp'}))
 unlock.reset()
 function show(){
 let route='/ar/'
 try{let path=decodeURIComponent(location.hash.slice(1));if(Object.hasOwn(pages,path))route=path}catch{}
 const ar=route.startsWith('/ar/')
 document.documentElement.lang=ar?'ar':'en'
 document.documentElement.dir=ar?'rtl':'ltr'
 const html=pages[route].replace(/\/photos\/\d+\.webp/g,x=>images[x])
 document.body.replaceWith(new DOMParser().parseFromString(html,'text/html').body)
 document.title=document.querySelector('h1').textContent+' | Orchid'
 for(const a of document.querySelectorAll('[data-scroll]'))a.onclick=e=>{e.preventDefault();document.getElementById(a.dataset.scroll)?.scrollIntoView()}
 const script=document.createElement('script');script.src='./site.js';document.body.append(script)
 window.scrollTo({top:0,behavior:'instant'})
 }
 window.onhashchange=show;show()
 }catch(err){btn.disabled=false;status.textContent=err.name==='OperationError'?'راجع كلمة مرور العرض':'تعذّر تحميل المعاينة. افتح الرابط في المتصفح وحاول تاني.'}
}




