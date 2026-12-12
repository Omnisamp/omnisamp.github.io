(()=>{
const $=x=>document.getElementById(x)
const states={
 start:['Overworld · Lần đầu','Bạn đang ở khu sinh tồn','Cứ chơi nhé! Dòng mời này tự trôi đi. Không cần bấm gì trong game.',['Chơi luôn','wild'],['Khám phá server','tour'],['Thử thần khí','range'],['Ẩn','wild']],
 wild:['Overworld · Tự do','Bạn đã có thể chơi bình thường','Chặt cây, đào hầm, làm nhà, gặp bạn. Không cần hoàn tất tutorial.',['/spawn','hub'],['/practice','range'],['/tutorial','tour'],['Thoát rồi vào lại','again']],
 again:['Overworld · Đăng nhập lại','Tiếp tục ở điểm đã thoát','Giữ vị trí cũ nếu an toàn. Lời mời chỉ hiện lần đầu.',['/spawn','hub'],['/practice','range'],['Chơi tiếp','wild']],
 tour:['Nhật Môn · Tham quan','Bạn muốn xem gì trước?','Đã lưu điểm trở về. Xem một quầy hoặc vào sân ngay.',['Quầy quay','roll'],['Cửa hàng','shop'],['Đến sân tập','range'],['Bỏ qua, về sinh tồn','return']],
 hub:['Nhật Môn · /spawn','Mua, bán, quay hoặc thử đồ','Tùy chọn quay lại nơi xuất phát luôn có sẵn.',['Quầy quay','roll'],['Cửa hàng','shop'],['Sân tập','range'],['Về sinh tồn','return']],
 roll:['Nhật Môn · Quầy quay','Xem món trước khi dùng vé','Có món dùng một lần, món mất khi chết và bản giới hạn lượt. Xem thử không tốn vé.',['Thử món mượn','range'],['Cửa hàng','shop'],['Về sinh tồn','return']],
 shop:['Nhật Môn · Cửa hàng','Mua vật liệu hoặc bán đồ dư','So giá hệ thống và số tiền ròng của đơn mua. Dùng /sethome để lưu nhà, /home để trở về.',['Đến sân tập','range'],['Quầy quay','roll'],['Về sinh tồn','return']],
 range:['Sân tập · Kho riêng','Chọn món ở phần bên dưới','Đổi tùy ý giữa 10 món. Không ảnh hưởng số vé hoặc đồ thật.',['Chọn thần khí','lab'],['Về sinh tồn','return']],
 return:['Overworld · Đã về','Trở lại nơi bạn đang chơi','Món mượn đã thu hồi. Kho thật và lượt sử dụng không đổi.',['Tiếp tục chơi','wild'],['/spawn','hub'],['/practice','range']]
}
function go(k){
 const [loc,hint,msg,...actions]=states[k]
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
 $('guide').innerHTML='<b>'+a.name+' · '+a.cd+' giây hồi</b><p>'+mode+' '+a.desc+'</p><p><b>Bài thực hành dự kiến</b> · '+document.querySelectorAll('#range tbody tr')[i].children[s+1].textContent+'</p>'
 $('profile').href=r.id+'.html';$('profile').textContent='Hồ sơ '+r.name
}
$('first').onclick=()=>show(0);$('second').onclick=()=>show(1);$('weapon').onchange=()=>show(0)
$('again').onclick=()=>{v.pause();go('start')}
$('leave').onclick=()=>{v.pause();go('return');location.hash='join';$('join').scrollIntoView()}
go('start');show(0)
})()
