(()=>{
 const by=id=>document.getElementById(id),pick=by('pick7'),wipe=by('wipe7'),frame=by('frame7'),vid=by('film7')
 let side='-scale',action=0,angle=''
 function select(){
  const d=relics[+pick.value],i=d.i*2+action
  const image=d.id+side+'.jpg'
  by('prev7').src='before/'+image
  by('now7').src='shots/'+image
  by('prev7').alt='Bản 06 · '+d.name
  by('now7').alt='Bản 07 · '+d.name
  by('note7').textContent=pick.selectedOptions[0].dataset.note
  by('link7').href=d.id+'.html#'+(action?'b':'test')
  by('link7').textContent='Thông số và GIF · '+d.skills[action].name+' ↗'
  for(let b of document.querySelectorAll('[data-take]')){
    b.textContent=d.skills[+b.dataset.take].name
    b.setAttribute('aria-pressed',+b.dataset.take===action)
  }
  for(let b of document.querySelectorAll('[data-side]'))b.setAttribute('aria-pressed',b.dataset.side===side)
  for(let b of document.querySelectorAll('[data-view7]'))b.setAttribute('aria-pressed',b.dataset.view7===angle)
  const f='fx/'+String(i).padStart(2,'0')
  if(vid.getAttribute('src')!==f+angle+'.mp4'){
   vid.pause();vid.src=f+angle+'.mp4';vid.poster=f+'-1.jpg';vid.load()
   vid.playbackRate=vid.defaultPlaybackRate=Number(by('speed7').value)
  }
 }
 pick.onchange=()=>{action=0;select()}
 const move=()=>{frame.style.setProperty('--wipe',wipe.value+'%');wipe.setAttribute('aria-valuetext','Bản 06 chiếm '+wipe.value+'%')}
 wipe.oninput=move
 for(let b of document.querySelectorAll('[data-side]'))b.onclick=()=>{side=b.dataset.side;select()}
 for(let b of document.querySelectorAll('[data-take]'))b.onclick=()=>{action=+b.dataset.take;select();vid.play().catch(()=>{})}
 for(let b of document.querySelectorAll('[data-view7]'))b.onclick=()=>{angle=b.dataset.view7;select();vid.play().catch(()=>{})}
 by('speed7').onchange=e=>vid.playbackRate=vid.defaultPlaybackRate=Number(e.target.value)
 for(let b of document.querySelectorAll('[data-advance]'))b.onclick=()=>{
  vid.pause(); if(vid.readyState>=1)vid.currentTime=Math.min(vid.duration,Math.max(0,vid.currentTime+Number(b.dataset.advance)/24))
 }
 const start=new URLSearchParams(location.search).get('item')
 if(relics.some(d=>d.id===start))pick.value=relics.findIndex(d=>d.id===start)
 move();select()
})()
