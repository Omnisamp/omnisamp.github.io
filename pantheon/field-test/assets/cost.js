(()=>{
 const el=id=>document.getElementById(id),val=k=>Math.max(0,Math.min(+el(k).max,Number(el(k).value)||0))
 const fmt=x=>Math.round(x).toLocaleString('vi-VN')+' đ'
 function calculate(){
  const count=val('mau')*val('rate')/100,unit=val('price')*(1-val('fee')/100),sales=count*val('price')
  const need=val('cost')-val('gift'),net=count*unit-need
  let n=need<=0?0:unit?Math.ceil(need/unit):Infinity
  el('cashout').textContent=count.toLocaleString('vi-VN',{maximumFractionDigits:2})+' người mua kỳ vọng · '+fmt(sales)+' doanh thu gộp. '+(net<0?'Thiếu ':'Dư ')+fmt(Math.abs(net))+'. '+(!Number.isFinite(n)?'Không có thu ròng trên mỗi đơn để bù chi phí.':'Cần '+n.toLocaleString('vi-VN')+' người mua để hòa vốn.'+(n>val('mau')?' Vượt số người chơi giả định.':''))
 }
 const inputs=document.querySelectorAll('.cash')
 inputs.forEach(x=>{x.oninput=calculate;x.onchange=()=>{x.value=val(x.id);calculate()}})
 el('restart').onclick=()=>{inputs.forEach(x=>x.value=x.defaultValue);calculate()}
 calculate()
})()
document.querySelectorAll('[data-price]').forEach(button=>button.onclick=()=>{
 const input=document.getElementById('price')
 input.value=button.dataset.price
 input.dispatchEvent(new Event('input'))
})
