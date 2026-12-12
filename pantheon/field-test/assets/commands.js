(()=>{
const input=document.getElementById('cmdfind')
const clean=s=>s.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')
const blocks=['commands','morecmd','planned'].map(id=>document.getElementById(id))
input.oninput=()=>{
 const q=clean(input.value)
 let n=0
 for (const el of blocks){
  const list=[...el.querySelectorAll('tbody tr')]
  let hits=0
  for(const row of list){
   row.hidden=!clean([...row.cells].map(td=>td.textContent).join(' ')).includes(q)
   if(!row.hidden)hits++
  }
  n+=hits
  el.querySelector('table').hidden=!hits
  el.hidden=!hits&&el!==blocks[0]
  el.querySelectorAll('p').forEach(p=>p.hidden=!!q)
 }
 document.getElementById('hits').textContent=!q?'':n?n+' kết quả':'Không tìm thấy lệnh.'
}
for(const a of document.querySelectorAll('.local a')){
 a.addEventListener('click',()=>{input.value='';input.oninput()})
}
})()
