(()=>{
 const by=id=>document.getElementById(id),buttons=[...document.querySelectorAll('[data-view]')],video=by('tour')
 const pictures=[
 ['gate','Điểm vào spawn'],['altar','Cổng RTP'],['crate','Quầy CRATE'],['treasure','Ba bệ rương'],
 ['test','Sân thử'],['targets','Ba làn bia'],['duel','Sàn PvP và khán đài'],['pvp','Cổng đấu trường'],
 ['market','Cửa hàng SHOP'],['hall','Chợ đấu giá AH'],['garden','Vườn phía nam'],['night','Spawn ban đêm']]
 let photo=0,loading,mode='orbit'
 function show(i){
  photo=(i+pictures.length)%pictures.length
  const [name,title]=pictures[photo]
  by('photo').src=by('openPhoto').href='shots/'+name+'.jpg?v=11'
  by('photo').alt=title
  by('caption').textContent=(photo+1)+' / '+pictures.length+' · '+title
 }
 function load(src){return new Promise((ok,bad)=>{const script=document.createElement('script');script.src='assets/'+src;script.onload=ok;script.onerror=bad;document.body.appendChild(script)})}
 function choose(view){
  const film=view==='orbit'||view==='ground'
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)))
  video.pause();video.hidden=!film
  by('inspect').hidden=view!=='model'
  by('photos').hidden=view!=='photos'
  by('viewinfo').textContent=film?'Quay trong Minecraft Java 26.3':view==='photos'?'Bấm ảnh để mở bản lớn':'Kéo để xoay · Màu khối giản lược'
  if(film){
   if(mode!==view){
    video.poster='shots/'+(view==='orbit'?'sky':'gate')+'.jpg?v=11'
    video.src='assets/'+view+'.mp4?v=11'
   }
   video.play().catch(()=>{})
  }else if(view==='photos')show(photo)
  else if(!loading){
   by('viewinfo').textContent='Đang tải bản đồ 3D…'
   loading=load('three.min.js').then(()=>load('studio.js?v=11')).then(()=>openMap()).then(()=>{
    if(mode==='model')by('viewinfo').textContent='Kéo để xoay · Màu khối giản lược'
   }).catch(()=>{by('fail').hidden=false;by('viewinfo').textContent='Bản đồ chưa tải được'})
  }
  mode=view
 }
 buttons.forEach(b=>b.onclick=()=>choose(b.dataset.view))
 by('back').onclick=()=>show(photo-1)
 by('next').onclick=()=>show(photo+1)
 document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{
  photo=+b.dataset.place;choose('photos');by('showcase').scrollIntoView({block:'start'})
 })
 const links=[...document.querySelectorAll('nav a[href^="#"]')]
 if(document.querySelector('base'))for(const a of document.querySelectorAll('a[href^="#"]'))a.href=location.pathname+location.search+a.hash
 function active(){
  const here=links.filter(a=>by(a.hash.slice(1)).getBoundingClientRect().top<120).pop()||links[0]
  for(const a of links)if(a===here)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
 }
 addEventListener('scroll',active,{passive:true});active()
 if(location.hash==='#inspect')choose('model')
 if(location.hash==='#visits')choose('photos')
 if(['#inspect','#visits','#whereTo','#install'].includes(location.hash))scrollTo(0,0)
 if(['#commands','#join','#spawn'].includes(location.hash))by('play').scrollIntoView()
 if(location.hash==='#range')by('collection').scrollIntoView()
})()
