const T=THREE,TAU=Math.PI*2,rad=Math.PI/180,cl=x=>Math.min(1,Math.max(0,x)),cos=Math.cos,sin=Math.sin
const $=id=>document.getElementById(id)
function studio(el,ortho=false){
 const scene=new T.Scene(),camera=ortho?new T.OrthographicCamera(-5.8,5.8,3.26,-3.26,.01,150):new T.PerspectiveCamera(39,1,.1,700)
 const renderer=new T.WebGLRenderer({canvas:el,alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75))
 function resize(){let w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 resize();new ResizeObserver(resize).observe(el)
 scene.add(new T.HemisphereLight(0xfff8e6,0xb0c6e6,.8))
 for(const [x,y,z,color,k] of [[4,8,6,0xfff4df,.68],[-3,4,-6,0x7abaff,.57]]){
 const l=new T.DirectionalLight(color,k);l.position.set(x,y,z);scene.add(l)}
 return {scene,camera,draw:()=>renderer.render(scene,camera),renderer}
}
function drag(c,change,zoom){
 let last=null
 c.onpointerdown=e=>{last=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)}
 c.onpointerup=c.onlostpointercapture=c.onpointercancel=()=>last=null
 c.onpointermove=e=>{if(!last)return;change((last[0]-e.clientX)*.012,(e.clientY-last[1])*.009);last=[e.clientX,e.clientY]}
 c.onwheel=e=>{if(e.ctrlKey||document.activeElement===c){e.preventDefault();zoom(e.deltaY>0?1.1:.9)}}
 c.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();change(({ArrowLeft:-.17,ArrowRight:.17})[e.key]||0,({ArrowUp:.1,ArrowDown:-.1})[e.key]||0)}}
}
function pose(cam,yaw,pitch,dist,x=0,y=0,z=0){
 cam.position.set(x+dist*cos(pitch)*sin(yaw),y+dist*sin(pitch),z+dist*cos(pitch)*cos(yaw));cam.lookAt(x,y,z)
}
function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
const unit=new T.BoxGeometry(1,1,1),mats={}
function block(p,x,y,z,w,h,d,c,glow=false){
 let key=c+''+glow;let mat=mats[key]??=new (glow?T.MeshBasicMaterial:T.MeshLambertMaterial)({color:c})
 let mesh=new T.Mesh(unit,mat);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);p.add(mesh);return mesh
}
async function bb(data){
 const tex=await new T.TextureLoader().loadAsync(data.textures[0].source)
 tex.magFilter=tex.minFilter=T.NearestFilter
 let mat=new T.MeshLambertMaterial({map:tex}),els=Object.fromEntries(data.elements.map(e=>[e.uuid,e])),bones={}
 let root=group(new T.Group())
 function parse(parent,g,base){
  let o=g.origin,bone=group(parent,...o.map((x,i)=>x-base[i]))
  bones[g.uuid]=bone;bone.userData.start=bone.position.clone()
  g.children.forEach(child=>{
   if(typeof child!=='string'){parse(bone,child,o);return}
   let e=els[child],geom=new T.BoxGeometry(...e.to.map((v,i)=>v-e.from[i])),uv=geom.attributes.uv,[u,v,U,V]=e.faces.south.uv
   for(let j=0;j<uv.count;j++)uv.setXY(j,(u+(U-u)*uv.getX(j))/64,1-(v+(V-v)*(1-uv.getY(j)))/64)
   let cube=new T.Mesh(geom,mat);cube.position.set(...e.origin.map((v,i)=>v-o[i]));cube.rotation.z=e.rotation[2]*rad;bone.add(cube)
  })
 }
 parse(root,data.outliner[0],[0,0,0])
 const rect=new T.Box3().setFromObject(root),dim=rect.getSize(new T.Vector3()),span=Math.max(dim.x,dim.y,dim.z)
 root.position.copy(rect.getCenter(new T.Vector3())).multiplyScalar(-1)
 function animate(index,t){
  const clip=data.animations[index]
  for(let [key,b] of Object.entries(bones)){
   b.position.copy(b.userData.start);b.scale.setScalar(1);b.rotation.set(0,0,0)
   for(let ch of ['rotation','position','scale']){
    let keys=clip.animators[key].keyframes.filter(k=>k.channel===ch)
    if(!keys.length)continue
    let i=keys.findIndex(k=>k.time>=t);if(i<0)i=keys.length-1
    let a=keys[Math.max(0,i-1)],z=keys[i],f=cl((t-a.time)/(z.time-a.time||1))
    const vals=['x','y','z'].map(k=>+a.data_points[0][k]*(1-f)+z.data_points[0][k]*f)
    if(ch==='position')b.position.add(new T.Vector3(...vals));else b[ch].set(...vals.map(v=>ch==='rotation'?v*rad:v))
   }
  }
 }
 return {root:root.parent,span,animate}
}
async function openMap(){
 const el=$('map'),s=studio(el),m=await fetch('assets/atlas.json?v=11').then(r=>r.json())
 s.camera.far=1800;s.camera.updateProjectionMatrix()
 const str=atob(m.r),b=new Uint8Array(str.length)
 for(let i=0;i<b.length;i++)b[i]=str.charCodeAt(i)
 const records=new Uint16Array(b.buffer),n=records.length/6
 const coords=new Int16Array(n*12),cols=new Uint8Array(n*12),index=new Uint32Array(n*6)
 const pal=m.c.map(c=>new T.Color(c)),sh=[.69,.8,.48,1,.73,.87],offs=[160,40,160]
 const pos=[0,1,2,0,2,3],neg=[0,2,1,0,3,2]
 for(let j=0;j<n;j++){
  let i=j*6,d=records[i]&7,a=d>>1,u=(a+1)%3,v=(a+2)%3
  let c=pal[records[i]>>3],light=255*sh[d],ord=(d&1)?pos:neg
  for(let k=0;k<4;k++){
   let p=j*12+k*3
   coords[p+a]=records[i+1]+(d&1)-offs[a]
   coords[p+u]=records[i+3]+((k===1||k===2)?records[i+4]:0)-offs[u]
   coords[p+v]=records[i+2]+(k>1?records[i+5]:0)-offs[v]
   cols[p]=c.r*light;cols[p+1]=c.g*light;cols[p+2]=c.b*light
  }
  for(let k=0;k<6;k++)index[i+k]=4*j+ord[k]
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(coords,3));geo.setAttribute('color',new T.BufferAttribute(cols,3,true));geo.setIndex(new T.BufferAttribute(index,1))
 s.scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true})))
 const views=[
  [0,17,0,399,.22,.85],[0,1,0,97,.13,1.25],[0,39,-69,179,.24,.36],
  [-67,15,0,96,1.4,.42],[68,10,0,81,-1.35,.63],[0,6,86,139,3.37,.89],
  [-33,5,-35,43,-.12,.5],[33,5,-35,43,.12,.5],[0,0,0,475,0,1.57]]
 let x,y,z,base,angle,pitch,zoom,rot=false,dirty=true,visible=false,last=0
 function spin(v){rot=v;$('mapspin').textContent=v?'Dừng xoay':'Tự xoay'}
 function scale(k){zoom=Math.max(.33,Math.min(2.2,zoom*k));dirty=true}
 function choose(){
  ;[x,y,z,base,angle,pitch]=views[Number($('focus').value)+1]
  zoom=1;spin(false);dirty=true
 }
 $('focus').onchange=choose;choose()
 $('resetMap').onclick=choose
 $('mapspin').onclick=()=>spin(!rot)
 drag(el,(dx,dy)=>{spin(false);angle+=dx;pitch=Math.min(1.57,Math.max(.03,pitch+dy));dirty=true},scale)
 $('plus').onclick=()=>scale(.85);$('minus').onclick=()=>scale(1.16)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true}).observe(el)
 new ResizeObserver(()=>dirty=true).observe(el)
 function loop(now){
  if(visible&&(rot||dirty)){
   if(rot)angle+=Math.min(.1,(now-last)/1000)*.21
   pose(s.camera,angle,pitch,base*zoom*Math.max(1,1.22/s.camera.aspect),x,y,z)
   s.draw();dirty=false
  }
  last=now;requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop);document.body.dataset.ready='1'
}
async function openItem(d){
 const c=$('model'),s=studio(c),path=id=>(d.fx?'effects/':'models/')+id+'.bbmodel?v=8'
 let obj=await bb(await fetch(path(d.id)).then(r=>r.json())),seq=0
 if(d.fx)$('effect').onchange=async e=>{
  const id=e.target.value, n=++seq
  try{
   const next=await bb(await fetch(path(id)).then(r=>r.json()))
   if(n!==seq)return
   s.scene.remove(obj.root)
   obj.root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}})
   obj=next;s.scene.add(obj.root)
   $('sourcefx').href=path(id);$('fail').hidden=true
   document.body.dataset.effect=id
   zoom=1;a=-.38;b=.14
  }catch(err){$('fail').hidden=false}
 }
 s.scene.add(obj.root)
 let a=-.38,b=.14,zoom=1,rot=!matchMedia('(prefers-reduced-motion: reduce)').matches
 function spin(v){rot=v;$('spin').textContent=v?'Dừng xoay':'Tự xoay'}
 spin(rot)
 drag(c,(dx,dy)=>{spin(false);a+=dx;b=Math.max(-1.52,Math.min(1.52,b+dy))},k=>zoom=Math.min(1.85,Math.max(.62,zoom*k)))
 $('spin').onclick=()=>spin(!rot)
 $('reset').onclick=()=>{a=-.38;b=.14;zoom=1;spin(false)}
 let last=0
 function loop(t){
  if(rot)a+=Math.min(.04,(t-last)/1000)*.43
  last=t
  if(c.getBoundingClientRect().bottom>0){
   pose(s.camera,a,b,zoom*obj.span*1.78*Math.max(1,1/s.camera.aspect))
   s.draw()
  }
  requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop);document.body.dataset.ready='1'
}
