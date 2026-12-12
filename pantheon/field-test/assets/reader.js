(()=>{
const $=id=>document.getElementById(id),root=document.documentElement
let size=17
try{size=+localStorage.pantheonSize||17;root.classList.toggle('night',localStorage.pantheonDark==='1')}catch{}
const resize=offset=>{size=Math.max(15,Math.min(22,size+offset));root.style.setProperty('--reading',size+'px');try{localStorage.pantheonSize=size}catch{}}
resize(0)
$('less').onclick=()=>resize(-1)
$('more').onclick=()=>resize(1)
$('theme').onclick=()=>{root.classList.toggle('night');try{localStorage.pantheonDark=root.classList.contains('night')?'1':'0'}catch{}}
$('openMenu').onclick=()=>{document.body.classList.add('drawer');$('closeMenu').focus()}
$('closeMenu').onclick=$('shade').onclick=()=>document.body.classList.remove('drawer')
const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')
$('find').oninput=e=>{
 for(let a of document.querySelectorAll('nav a')){
  let d=relics.find(i=>a.getAttribute('href')===i.id+'.html')
  a.hidden=!normal(a.innerText+a.textContent+(d?' '+d.god+' '+d.skills.map(x=>x.name).join(' '):'')).includes(normal(e.target.value.trim()))
 }
}
addEventListener('keydown',e=>{if(e.key==='Escape')$('closeMenu').click();if(e.key==='/'&&!e.target.matches('input,textarea,select')){e.preventDefault();if(innerWidth<=960)$('openMenu').click();$('find').focus()}})
addEventListener('scroll',()=>{$('progress').style.width=100*scrollY/Math.max(1,root.scrollHeight-innerHeight)+'%'},{passive:true})
document.querySelector('nav [aria-current]')?.scrollIntoView({block:'nearest'})
for(let b of document.querySelectorAll('[data-film]')){
 b.onclick=()=>{let v=$(b.dataset.target);v.src=b.dataset.film;v.poster='';v.playbackRate=v.defaultPlaybackRate;v.play().catch(()=>{});for(let f of b.parentElement.querySelectorAll('[data-film]')) f.classList.toggle('primary',b===f)}
}
for(let b of document.querySelectorAll('[data-half]')){
 b.onclick=()=>{let v=$(b.dataset.half),slow=v.defaultPlaybackRate===1
 v.playbackRate=v.defaultPlaybackRate=slow ? 0.5 : 1;b.setAttribute('aria-pressed',slow)
 b.classList.toggle('primary',slow);v.play().catch(()=>{})}
}
document.addEventListener('play',e=>document.querySelectorAll('video').forEach(x=>{if(e.target!==x)x.pause()}),true)
})();
for (const check of document.querySelectorAll('[data-layer]')){
  const render=()=>{document.getElementById(check.dataset.layer).hidden=!check.checked}
  check.addEventListener('change',render)
  render()
}

document.querySelector('nav').addEventListener('click',e=>{if(e.target.closest('a'))document.body.classList.remove('drawer')})
