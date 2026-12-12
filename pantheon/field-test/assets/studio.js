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
 let m=await fetch('assets/atlas.json').then(r=>r.json()),s=studio($('map'))
 const cells=new Uint8Array(210*210*147),ix=(x,y,z)=>(y*210+z)*210+x
 for(let [x,y,z,n,c] of m.r)cells.fill(c,ix(x,y,z),ix(x+n,y,z))
 const coords=[],cols=[],idxs=[],pal=Object.fromEntries(Object.entries(m.c).map(([k,v])=>[k,new T.Color(v)]))
 let dirs=[[1,0,0,1],[0,1,0,210*210],[0,0,1,210]]
 for(let [x0,y,z,n,c] of m.r)for(let x=x0;x<x0+n;x++){
  let idx=ix(x,y,z),color=pal[c]
  for(let a=0;a<3;a++)for(let sign of [1,-1]){
   let normal=dirs[a],u=dirs[(a+1)%3],v=dirs[(a+2)%3]
   if(cells[idx+normal[3]*sign])continue
   let off=coords.length/3,light=(a===1?(sign>0?1:.49):a===0?.8:.68)*(.93+Math.cos(idx*117)*.05)
   for(let [l,k] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    for(let j=0;j<3;j++)coords.push([x-104,y-34,z-104][j]+.5*(normal[j]*sign+u[j]*l+v[j]*k))
    cols.push(color.r*light,color.g*light,color.b*light)
   }
   for(let delta of (sign>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]))idxs.push(off+delta)
  }
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(idxs)
 s.scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true})))
 let angle=.28,pitch=.64,base=263,zoom=1,x=0,y=13,z=0,rot=!matchMedia('(prefers-reduced-motion:reduce)').matches
 function spin(v){rot=v;$('mapspin').textContent=v?'Dừng xoay':'Tự xoay'}
 function scale(k){zoom=Math.max(.42,Math.min(2.2,zoom*k))}
 spin(rot)
 drag($('map'),(dx,dy)=>{spin(false);angle+=dx;pitch=Math.min(1.52,Math.max(-.41,pitch+dy))},scale)
 $('mapspin').onclick=()=>spin(!rot)
 $('plus').onclick=()=>scale(.85);$('minus').onclick=()=>scale(1.16)
 $('focus').onchange=()=>{
  let i=+$('focus').value
  ;[x,z]=i<0?[0,0]:m.m[i];base=i<0?263:85;y=i<0?13:18;zoom=1;pitch=i<0?.64:.39;angle=i<0?.28:.24;spin(false)
 }
 let last=0
 function loop(now){
  if(rot)angle+=Math.min(.06,(now-last)/1000)*.2
  last=now
  if($('map').getBoundingClientRect().bottom>0){
   pose(s.camera,angle,pitch,base*zoom*Math.max(1,1.17/s.camera.aspect),x,y,z);s.draw()
  }
  requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop);document.body.dataset.ready='1'
}

async function openItem(d){
 const c=$('model'),s=studio(c),path=id=>(d.fx?'effects/':'models/')+id+'.bbmodel'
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
