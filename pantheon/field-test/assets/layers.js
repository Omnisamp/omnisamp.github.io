(()=>{
const el=x=>document.getElementById(x),seek=el('seek'),btn=el('animate'),choices=[...document.querySelectorAll('[data-sheet]')]
let count=1,frame=0,active,run=!matchMedia('(prefers-reduced-motion: reduce)').matches
function update(){
 const src='sprites/'+active.dataset.sheet+(count===1?'':'_'+frame)+'.png'
 el('sheet').src=el('png').href=src
 seek.value=frame+1;el('scount').textContent=(frame+1)+' / '+count
 btn.textContent=run&&count>1?'Dừng':'Phát'
}
function pick(b){
 active=b;count=Number(b.dataset.count);frame=count-1
 el('sname').textContent=b.textContent
 choices.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
 seek.max=count;seek.disabled=btn.disabled=count===1
 update()
}
choices.forEach(b=>b.onclick=()=>pick(b));pick(choices[0])
seek.oninput=()=>{run=false;frame=+seek.value-1;update()}
btn.onclick=()=>{run=!run;update()}
setInterval(()=>{if(!run||count===1||document.hidden)return
 frame=(frame+1)%count;update()
},175)
})()
