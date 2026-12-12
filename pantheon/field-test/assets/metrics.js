(()=>{
const $=id=>document.getElementById(id),vn=x=>x.toLocaleString('vi-VN'),pct=x=>(100*x).toLocaleString('vi-VN',{minimumFractionDigits:1,maximumFractionDigits:1})+'%'
if($('measure')){
 const rows=[...document.querySelectorAll('.metric')],inputs=rows.map(r=>[...r.querySelectorAll('input')])
 function update(msg){
  const ns=[]
  rows.forEach((r,i)=>{
   const [n,a]=inputs[i].map(f=>f.value===''?null:f.valueAsNumber)
   let out='—',w=0
   if(n!==null||a!==null){
    if(!Number.isSafeInteger(n)||!Number.isSafeInteger(a)||n<=0||a<0||a>n)out='Kiểm tra hai số đếm'
    else{
     const p=a/n,z=1.96,d=1+z*z/n,c=(p+z*z/2/n)/d,b=z*Math.sqrt(p*(1-p)/n+z*z/4/n/n)/d
     out=pct(p)+' · '+pct(Math.max(0,c-b))+' – '+pct(Math.min(1,c+b))
     w=100*p
     ns[i]=n
    }
   }
   r.querySelector('output').textContent=out
   r.querySelector('.track div').style.width=w+'%'
  })
  const order=[0,1,2,4,3].map(i=>ns[i]).filter(Boolean)
  if(order.some((v,i)=>i&&v>order[i-1]))msg+=' Kiểm tra lại mẫu số theo tuổi nhóm.'
  $('kind').textContent=msg
 }
 function fill(arr,msg){inputs.flat().forEach((x,i)=>x.value=arr[i]??'');update(msg)}
 $('demo').onclick=()=>fill([100,61,100,34,100,20,100,9,100,7],'Ví dụ giả định trên 100 người. Không phải kết quả server.')
 $('clear').onclick=()=>fill([],'Chưa nhập số liệu.')
 $('measure').oninput=()=>update('Số tự nhập · Tỷ lệ và khoảng Wilson 95%.')
}
if($('power')){
 const refresh=()=>{
  const p=$('base').valueAsNumber/100,q=p+$('lift').valueAsNumber/100
  const h=2*(Math.asin(Math.sqrt(q))-Math.asin(Math.sqrt(p))),n=Math.ceil(2*(1.96+.8416)**2/(h*h))
  $('samples').textContent=p>0&&q>p&&q<1&&Number.isSafeInteger(2*n)?'Ước tính '+vn(n)+' người mỗi nhóm · Tổng '+vn(2*n)+' người đủ thời gian theo dõi.':'Nhập tỷ lệ nền và mức tăng dương có tổng dưới 100%.'
 }
 $('power').oninput=refresh;refresh()
}
})()
;(()=>{
 const form=document.getElementById('abresult')
 if(!form)return
 const out=document.getElementById('delta')
 const fmt=x=>(100*x).toLocaleString('vi-VN',{minimumFractionDigits:2,maximumFractionDigits:2})
 function wilson(a,n){
  const p=a/n,z=1.96,d=1+z*z/n,c=(p+z*z/2/n)/d,b=z*Math.sqrt(p*(1-p)/n+z*z/4/n/n)/d
  return [p,c-b,c+b]
 }
 form.oninput=()=>{
  const values=[...form.querySelectorAll('input')].map(e=>e.valueAsNumber)
  const [n,a,m,b]=values
  if(!values.every(Number.isSafeInteger)||n<=0||m<=0||a<0||a>n||b<0||b>m){out.textContent='Cần đủ bốn số đếm hợp lệ. Số người quay lại không vượt quá số người đủ ngày.';return}
  const [p,l,h]=wilson(a,n),[q,u,v]=wilson(b,m),d=q-p
  const low=d-Math.hypot(q-u,h-p),high=d+Math.hypot(v-q,p-l)
  out.textContent='A '+fmt(p)+'% · B '+fmt(q)+'% · Chênh '+fmt(d)+' điểm phần trăm. Khoảng 95% từ '+fmt(low)+' đến '+fmt(high)+' điểm phần trăm.'+(low<=0&&high>=0?' Khoảng này chứa 0, chưa xác định được chiều thay đổi.':'')
 }
})()
