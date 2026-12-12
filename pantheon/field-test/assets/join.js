(()=>{
const $=x=>document.getElementById(x)
const states={
 start:['Lần đầu đăng nhập','Spawn Nhật Môn','Ghé các quầy hoặc gõ /rtp để ra tự nhiên.',['/rtp','rtp'],['Cửa hàng','shop'],['Quầy quay','roll'],['Sân tập','range'],['Đấu trường','arena'],['Hướng dẫn','tour']],
 rtp:['/rtp','Chọn thế giới','Overworld · Miễn phí · Chờ 2 giây · Hồi 60 giây.',['Overworld','wild'],['Đóng','hub']],
 wild:['Overworld','Khu sinh tồn','Tìm chỗ xây nhà và lưu vị trí bằng /sethome nha.',['/sethome nha','saved'],['/spawn','hub'],['Đăng nhập lại','again']],
 saved:['Overworld','Đã lưu nhà','Gõ /home nha khi cần quay lại vị trí này.',['/spawn','hub'],['Đăng nhập lại','again']],
 again:['Đăng nhập lại','Vị trí đã thoát','Tiếp tục ở vị trí cũ nếu an toàn.',['/spawn','hub'],['Tiếp tục','wild']],
 tour:['Hướng dẫn · Dự kiến','Các điểm tại spawn','Quầy quay ở phía tây, sân tập phía đông, đấu trường phía nam. Gõ /rtp để ra tự nhiên.',['Cửa hàng','shop'],['Quầy quay','roll'],['Thử đồ','range'],['Đấu trường','arena'],['/rtp','rtp']],
 hub:['/spawn','Spawn Nhật Môn','Chọn khu vực hoặc dùng lệnh.',['/rtp','rtp'],['Cửa hàng','shop'],['Quầy quay','roll'],['Sân tập','range'],['Đấu trường','arena']],
 roll:['Quầy quay · Dự kiến','Thần khí','Xem tỷ lệ, dùng vé hoặc mượn thử tại sân.',['Thử món','range'],['Cửa hàng','shop'],['Quay lại','hub'],['/rtp','rtp']],
 shop:['Cửa hàng','Mua và bán','/shop mua đồ · /sell bán đồ · /orders đơn mua · /ah đấu giá.',['Quầy quay','roll'],['Quay lại','hub'],['/rtp','rtp']],
 arena:['PVP · Phía nam','Cổng đỏ','Xem từ khán đài hoặc mời một người đấu. Hai bên cần xác nhận trước khi vào sàn.',['Xem khán đài','seats'],['Mời đấu','consent'],['Về spawn','hub']],
 seats:['Khán đài','Chế độ xem','Không tham gia trận và không nhận sát thương.',['Về cổng','arena'],['Về spawn','hub']],
 consent:['Sàn đấu · Dự kiến','Xác nhận rủi ro','Nếu chết, thần khí loại theo mạng sẽ biến mất. Cả hai cần đồng ý.',['Cả hai đồng ý','duel'],['Hủy','arena']],
 duel:['Trận đấu','Đã vào sàn','Chỉ hai người trong trận có thể gây sát thương cho nhau.',['Kết thúc và về spawn','hub']],
 range:['Sân tập · Dự kiến','Chọn món','Mượn miễn phí.',['Xem danh sách','lab'],['Trở lại spawn','hub']],
 return:['Rời sân','Spawn Nhật Môn','Đã trả đồ mượn. Dùng /rtp để ra tự nhiên.',['/rtp','rtp'],['Các quầy','hub']]
}
let saved=false
function go(k){
 const [loc,hint,msg,...actions]=states[k]
 if(k==='start')saved=false
 if(k==='saved')saved=true
 if(saved&&['hub','return'].includes(k))actions.push(['/home nha','wild'])
 $('walk').dataset.stage=k
 $('moment').innerHTML='<span class="eyebrow">'+loc+'</span><h3>'+hint+'</h3><p>'+msg+'</p>'
 $('actions').replaceChildren(...actions.map(([title,step],i)=>{
  const b=document.createElement('button')
  b.textContent=title;b.className=i?'btn':'btn primary';b.dataset.to=step
  b.onclick=()=>{if(step==='lab'){location.hash='range';$('weapon').focus({preventScroll:true});return}
   go(step)
   if(step==='range'){location.hash='range';$('range').scrollIntoView()}
  };return b
 }))
}
const v=$('demoFilm')
function show(s){
 const i=+$('weapon').value,r=relics[i],a=r.skills[s],n=String(i*2+s).padStart(2,'0')
 v.pause();v.poster='fx/'+n+'-1.jpg';v.src='fx/'+n+'-pair.mp4';v.load()
 for(const [j,k] of ['first','second'].entries()){
  $(k).textContent=(j?'B · ':'A · ')+r.skills[j].name
  $(k).classList.toggle('primary',s===j);$(k).setAttribute('aria-pressed',String(s===j))
 }
 const mode=i===9?'Nội tại khi bị đánh · 25% khi đủ điều kiện. Clip mẫu chọn lần kích hoạt.':i===7?'Mặc giáp rồi chọn kỹ năng trong sổ.':r.slot.includes('Tay')?(s?'Cúi và nhấp phải.':'Nhấp phải.'):'Chọn kỹ năng trong sổ.'
 $('guide').innerHTML='<b>'+a.name+' · '+a.cd+' giây hồi</b><p>'+mode+' '+a.desc+'</p>'
 $('profile').href=r.id+'.html';$('profile').textContent='Hồ sơ '+r.name
}
$('first').onclick=()=>show(0);$('second').onclick=()=>show(1);$('weapon').onchange=()=>show(0)
$('again').onclick=()=>{v.pause();go('start')}
$('leave').onclick=()=>{v.pause();go('return');location.hash='join';$('join').scrollIntoView()}
go('start');show(0)
})()
