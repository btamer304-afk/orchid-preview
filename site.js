(()=>{
const $=s=>document.querySelector(s),slides=[...document.querySelectorAll('.back')]
let n=0
function move(d){if(!slides.length)return;slides[n].classList.remove('show');n=(n+d+slides.length)%slides.length;slides[n].classList.add('show');$('#current').textContent='0'+(n+1);$('.line i').style.width=100*(n+1)/slides.length+'%'}
$('#prev')?.addEventListener('click',()=>move(-1))
$('#next')?.addEventListener('click',()=>move(1))
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('#nav').classList.toggle('open'))
document.querySelectorAll('.service').forEach(s=>s.onmouseenter=()=>s.closest('.split').querySelector('.feature').src=s.dataset.photo)

const dialog=document.querySelector('.gallerySection dialog')
if(dialog){
 const full=dialog.querySelector('img')
 document.querySelectorAll('.zoom').forEach(b=>b.onclick=()=>{
  full.src=b.firstElementChild.src
  full.alt=b.firstElementChild.alt
  dialog.showModal()
 })
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
}
document.onkeydown=e=>{
 if(e.key==='Escape'&&$('#nav').classList.contains('open')){$('#menu').click();$('#menu').focus()}
}
})()