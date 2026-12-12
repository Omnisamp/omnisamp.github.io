const el=k=>document.getElementById(k)
let initial=()=>({tickets:30,draws:0,life:0,rare:0,bag:[],last:null,history:[],chosen:false})
let s=initial()
let random=n=>Math.floor(Math.random()*n)
function percent(){return s.rare>=29?[0,0,100]:s.life>=9?[0,92,8]:[60,32,8]}
function draw(){
 if(!s.tickets)return
 let [a,b]=percent(),r=random(100),tier=r<a?0:r<a+b?1:2
 let group=relics.filter(d=>d.t===tier),d=group[random(group.length)]
 s.draws++;s.tickets--;s.life=tier===0?s.life+1:0;s.rare=tier===2?0:s.rare+1
 s.bag.push({id:d.i,left:d.n,serial:s.draws});s.last=d
 s.history.unshift('#'+s.draws+' · '+d.name+' · '+['Dùng một lần','Theo mạng','Độc bản '+d.n+' lượt'][tier])
}
function display(msg){
 el('pick24').hidden=s.draws<24||s.chosen;el('tickets').textContent=s.tickets;el('life').textContent=10-s.life;el('rare').textContent=30-s.rare
 el('odds').textContent=percent().map(v=>v+'%').join(' / ')
 el('once').disabled=!s.tickets;el('ten').disabled=s.tickets<10
 const d=s.last
 el('result').innerHTML=d?'<img alt="'+d.name+'" src="shots/'+d.id+'0.jpg"><div><small>Lượt '+s.draws+'</small><h3>'+d.name+'</h3><a class="btn" href="'+d.id+'.html">Xem kỹ năng</a></div>':'<p>Mở một vé để xem kết quả. Mỗi lượt cộng vào kho thử bên dưới.</p>'
 el('status').textContent=msg
 el('bag').replaceChildren()
 const totals={}
 for(let b of s.bag)totals[b.id]=(totals[b.id]||0)+1
 for(let id in totals){
 let d=relics[id],b=s.bag.find(q=>q.id===+id),node=document.createElement('div')
 node.innerHTML='<b>'+d.name+' × '+totals[id]+'</b><br><span class="mini">'+(d.t===2?'Số thử #'+String(b.serial).padStart(3,'0')+' · ':'')+(d.t===1?'Không giới hạn · mất khi chết':'Bản đang cầm còn '+b.left+' lượt')+'</span>'
 let btn=document.createElement('button');btn.textContent=d.id==='sontinh'?'Thử nhận đòn':'Dùng 1 lần'
 btn.onclick=()=>{
 if(d.id==='sontinh'){display('Nón Tản Viên · '+(Math.random()<.25?'Núi dựng lên.':'Chưa kích hoạt.')+' Mỗi lần thử giả định đã hồi xong.');return}
 let used=d.t!==1&&--b.left===0
 if(used)s.bag.splice(s.bag.indexOf(b),1)
 display(d.name+(used?' đã hết lượt.':d.t===1?' vẫn còn vì nhân vật chưa chết.':' còn '+b.left+' lượt.'))
 }
 node.append(btn);el('bag').append(node)
 }
 if(!s.bag.length)el('bag').textContent='Kho đang trống.'
 el('history').replaceChildren()
 for(let h of s.history){let p=document.createElement('div');p.textContent=h;el('history').append(p)}
}
el('once').onclick=()=>{draw();display('Đã mở một vé.')}
el('ten').onclick=()=>{for(let i=0;i<10;i++)draw();display('Đã tính riêng từng lượt. Xem thứ tự trong lịch sử.')}
el('die').onclick=()=>{let n=s.bag.length;s.bag=s.bag.filter(q=>relics[q.id].t!==1);display('Đã chết. Xóa '+(n-s.bag.length)+' món theo mạng, không rơi ra ngoài.')}
el('reset').onclick=()=>{s=initial();display('Đã khởi tạo lại 30 vé thử.')}
display('Đây là mô phỏng cục bộ. Tải lại trang sẽ xóa kết quả.')


for(const d of relics.filter(d=>d.t===1)){
 const choose=document.createElement('button')
 choose.textContent=d.name
 choose.onclick=()=>{
  if(s.draws<24||s.chosen)return
  s.chosen=true;s.bag.push({id:d.i,left:0})
  s.history.unshift('Quyền chọn sau 24 lượt · '+d.name)
  display('Đã nhận '+d.name+'. Hai mốc bảo đảm không thay đổi.')
 }
 el('choice').append(choose)
}
