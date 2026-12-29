import * as T from 'three'
export {T}
export const PI=Math.PI,TAU=PI*2,R=72, loop=TAU*R, clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const range=(l,h)=>l+(h-l)*rand()
let seed=12345
export const rand=()=> (seed=seed*16807%2147483647)/2147483647
export const pick=a=>a[Math.floor(rand()*a.length)]
export const wrap=(x,r=TAU)=>((x+r/2)%r+r)%r-r/2
export const worldPos=(x,z,h=0)=>{let s=Math.cos(x/R)*(R+h);return v((R+h)*Math.sin(x/R),s*Math.cos(z/R),s*Math.sin(z/R))}
export const orient=(x,z,yaw=0)=>new T.Quaternion().setFromEuler(new T.Euler(z/R,yaw,-x/R,'XZY'))
export function put(group,x,z,h=0,yaw=0) {
 group.position.copy(worldPos(x,z,h))
 group.quaternion.copy(orient(x,z,yaw))
 return group
}
export const group=(par,x=0,y=0,z=0)=>{let g=new T.Group();par?.add(g);g.position.set(x,y,z);return g}
export const place=(par,x,z,h,yaw)=>put(group(par),x,z,h,yaw)
export const tex={},mats={}
export async function loadArt(progress){
 let images='snow bough alps moon bakery maison knit chalets wall inside shops dining'.split(' '),done=0
 await Promise.all(images.map(async f=>{
 // Decode from a same-document image. The publisher allows anonymous asset loads.
 const t=await new T.TextureLoader().loadAsync(window.noelPack?.[f]||'./assets/'+f+'.webp')
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 tex[f]=t
 progress(++done/images.length)
 }))
 for(let [f,n] of [['chalets',['chalet','red']],['shops',['library','toy']],['dining',['luna','cacao']],['inside',['books','fire','bake','toys']],['wall',['plank','panel','window','door']]]){
   let cols=f==='inside'?1:2
   n.forEach((name,i)=>cut(f,name,i,cols,n.length/cols))
 }
 tex.knit.wrapS=tex.knit.wrapT=T.RepeatWrapping
 // The cuffs and scarves only need one band of the large knit pattern.
 tex.wool=tex.knit.clone()
 tex.wool.repeat.set(2.5,.18)
 tex.wool.offset.y=.316
 tex.snow.wrapS=tex.snow.wrapT=T.RepeatWrapping
 tex.alps.wrapS=T.MirroredRepeatWrapping
}
function cut(from,name,i,cols,rows){
 const t=tex[name]=tex[from].clone()
 t.repeat.set(.992/cols,.992/rows)
 t.offset.set((i%cols+.004)/cols,1-(Math.floor(i/cols)+.996)/rows)
 t.needsUpdate=true
}
export function canvasMap(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
export const paint=(key,props={},flat=false)=>mats[key]??=new (flat?T.MeshBasicMaterial:T.MeshPhongMaterial)(props)
export function material(mat){
 if(mat?.isMaterial)return mat
 if(typeof mat==='string'&&tex[mat])return paint(mat,{map:tex[mat],side:T.DoubleSide},true)
 return paint('lit',{shininess:12,specular:0x22212b})
}
export function metal(c){
 return paint('metal'+c,{color:c,specular:0xffedc8,shininess:54,emissive:new T.Color(c).multiplyScalar(.12)})
}
export const lit=c=>paint('unlit'+c,{color:c},true)
const ballGeo=new T.SphereGeometry(1,10,7),boxGeo=new T.BoxGeometry(),planeGeo=new T.PlaneGeometry(),tubeGeo=new T.CylinderGeometry(1,1,1,8),tipGeo=new T.ConeGeometry(1,1,9),ballLow=new T.SphereGeometry(1,7,4)
const shapes=new Map(),rings={}
export const shape=(id,builder)=>{if(!shapes.has(id))shapes.set(id,builder());return shapes.get(id)}
export function obj(p,geometry,m,x,y,z,sx=1,sy=1,sz=1){
 const o=new T.Mesh(geometry,material(m))
 if(typeof m==='number'||(typeof m==='string'&&m.startsWith('#')))o.tint=m
 p.add(o);o.position.set(x,y,z);o.scale.set(sx,sy,sz)
 return o
}
export const box=(p,m,x,y,z,a,b,c)=>obj(p,boxGeo,m,x,y,z,a,b,c)
export const plane=(p,m,x,y,z,a,b)=>obj(p,planeGeo,m,x,y,z,a,b,1)
export const ball=(p,m,x,y,z,a,b=a,c=a)=>obj(p,a<.09?ballLow:ballGeo,m,x,y,z,a,b,c)
export const rod=(p,m,x,y,z,a,b,c=a)=>obj(p,tubeGeo,m,x,y,z,a,b,c)
export const tip=(p,m,x,y,z,a,b,c=a)=>obj(p,tipGeo,m,x,y,z,a,b,c)
export function line(p,m,a,b,r=.02){
 const d=v(...b).sub(v(...a)),mid=v(...a).addScaledVector(d,.5)
 let l=rod(p,m,mid.x,mid.y,mid.z,r,d.length())
 l.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return l
}
export function profile(p,m,id,rows,x=0,y=0,z=0,depth=1,n=14){
 const geo=shape(id,()=>new T.LatheGeometry(rows.map(([a,b])=>new T.Vector2(a,b)),n))
 return obj(p,geo,m,x,y,z,1,1,depth)
}
export function ring(p,m,x,y,z,r,w=.1){
 let ratio=Math.round(w/r*100)
 return obj(p,rings[ratio]??=new T.TorusGeometry(1,ratio/100,5,16),m,x,y,z,r,r,r)
}
export function star(p,m,x,y,z,r,points=5){
 let geo=shape('star'+points,()=>{
  const path=new T.Shape()
  for(let i=0;i<=2*points;i++){
   let a=i*PI/points,d=i%2?.45:1
   path[i?'lineTo':'moveTo'](d*Math.sin(a),d*Math.cos(a))
  }
  return new T.ExtrudeGeometry(path,{depth:.09,bevelSize:.045,bevelThickness:.04,bevelSegments:1})
 })
 return obj(p,geo,m,x,y,z,r,r,r)
}
export function shadow(p,x,z,w,d,y=.014){
 tex.contact??=canvasMap(128,128,c=>{
 let a=c.createRadialGradient(64,64,0,64,64,64)
 a.addColorStop(0,'rgba(10,10,30,.92)');a.addColorStop(.5,'rgba(9,14,34,.5)');a.addColorStop(1,'rgba(20,21,45,0)')
 c.fillStyle=a;c.fillRect(0,0,128,128)
 })
 const q=plane(p,paint('shadow',{map:tex.contact,transparent:true,depthWrite:false},true),x,y,z,w,d);q.rotation.x=-PI/2
 return q
}
export function glow(p,x,y,z,c=0xffc259,r=.6,power=1){
 const a=new T.Object3D()
 a.dot={r,c,power};a.position.set(x,y,z);p.add(a);return a
}
export const bulb=(p,x,y,z,c,r=.28,power=1)=>glow(p,x,y,z,c,r,power)
// A single point pass gives subpixel lamps a soft additive halo, without blurring the HUD.
const lampVS='attribute vec3 tint;attribute vec2 size; varying vec3 col; uniform float pixels;uniform float time;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;if(size.x==0.){gl_Position=vec4(2.,2.,2.,1.);return;}float dia=size.x*pixels/max(.15,-p.z);float flicker=1.+.10*sin(time*2.7+position.x*32.+position.y*41.);col=tint*size.y*flicker*min(1.,dia/3.)*(1.-smoothstep(27.,49.,-p.z));gl_PointSize=clamp(dia,2.,320.);}'
const lampFS='varying vec3 col;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.||dot(col,col)<.0001)discard;float b=exp(-d*4.7)*.62+exp(-d*d*55.)*.67+(1.-smoothstep(.07,.135,d))*1.4;gl_FragColor=vec4(col*b,1.);}'
export const lightUniforms={time:{value:0},pixels:{value:850}}
function lights(root,list,dynamic){
 if(!list.length)return
 let n=list.length,pos=new T.BufferAttribute(new Float32Array(n*3),3),sz=new T.BufferAttribute(new Float32Array(n*2),2),cl=new T.BufferAttribute(new Float32Array(n*3),3)
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',pos);geo.setAttribute('size',sz);geo.setAttribute('tint',cl)
 let dots=new T.Points(geo,paintGlow())
 dots.frustumCulled=false;dots.renderOrder=4;root.add(dots)
 for(let i=0;i<n;i++){
   let {r,c,power}=list[i].dot
   let col=new T.Color(c).convertLinearToSRGB()
   cl.setXYZ(i,col.r,col.g,col.b);sz.setXY(i,r,power)
 }
 return function update(){
  for(let i=0;i<n;i++){
    let o=list[i],e=o.matrixWorld.elements
    pos.setXYZ(i,e[12],e[13],e[14])
    if(dynamic)sz.setX(i,o.dot.r*(o.shown?1:0))
  }
  pos.needsUpdate=true;if(dynamic)sz.needsUpdate=true
 }
}
function paintGlow(){return mats.glow??=new T.ShaderMaterial({vertexShader:lampVS,fragmentShader:lampFS,uniforms:lightUniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending})}
// Author props hierarchically, then group them by shared geometry and material for the GPU.
export function batch(root,src,dynamic=false){
 let groups=new Map(),lamps=[]
 src.traverse(o=>{
  if(o.dot)lamps.push(o)
  if(!o.isMesh)return
  let key=o.geometry.id+' '+o.material.id
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(o)
 })
 let drawList=[]
 for(let list of groups.values()){
  let a=list[0],mesh=new T.InstancedMesh(a.geometry,a.material,list.length)
  mesh.frustumCulled=!dynamic
  root.add(mesh)
  if(a.material.transparent)mesh.renderOrder=1
  if(list.some(o=>o.tint!=null)){
    for(let i=0;i<list.length;i++){list[i].drawColor=new T.Color(list[i].tint??0xffffff);mesh.setColorAt(i,list[i].drawColor)}
  }
  drawList.push({mesh,list})
 }
 let updateLight=lights(root,lamps,dynamic)
 function update(){
   if(dynamic){
     src.traverse(o=>{o.shown=o.visible&&(!o.parent||o.parent.shown)})
   }
   src.updateMatrixWorld()
   for(let {mesh,list} of drawList){
     let n=0
     for(let o of list)if(!dynamic||o.shown){if(dynamic&&o.drawColor)mesh.setColorAt(n,o.drawColor);mesh.setMatrixAt(n++,o.matrixWorld)}
     mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(dynamic&&mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   }
   updateLight?.()
 }
 update()
 return dynamic?update:null
}
export function clearBatch(root){
 root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isPoints)o.geometry.dispose()});root.clear()
}
export function addSun(scene,indoors=false){
 const amb=new T.HemisphereLight(indoors?0xffdfc0:0xc7d9ff,indoors?0xf2a67a:0x9282a6,indoors?2.3:1.65)
 const key=new T.DirectionalLight(0xffd198,indoors?1.6:2.1)
 const rim=new T.DirectionalLight(0xb4dbff,indoors?.5:1.25)
 const g=group(scene);key.position.set(-.6,1,1);rim.position.set(.7,.6,-1)
 g.add(amb,key,key.target,rim,rim.target)
 return g
}
// Compact visible instances only after a meaningful camera move. Working in world
// space lets the same frustum test cover the far side of the planet and its poles.
export function spatialFilter(root){
 const entries=[],prev=v(0,9999,0),lastRotation=new T.Quaternion(),clip=new T.Frustum(),m=new T.Matrix4()
 root.traverse(mesh=>{
   if(!mesh.isInstancedMesh||mesh.count<3)return
   const num=mesh.count,mat=mesh.instanceMatrix.array.slice(),tint=mesh.instanceColor?.array.slice()
   mesh.geometry.computeBoundingSphere()
   const bounds=mesh.geometry.boundingSphere,boxes=[]
   for(let i=0;i<num;i++){
    let b=bounds.clone().applyMatrix4(m.fromArray(mat,i*16))
    b.radius+=.83
    boxes.push(b)
   }
   entries.push({mesh,num,mat,tint,boxes})
 })
 let aspect=0
 return camera=>{
   if(prev.distanceToSquared(camera.position)<.09&&lastRotation.angleTo(camera.quaternion)<.022&&camera.aspect===aspect)return
   aspect=camera.aspect;lastRotation.copy(camera.quaternion);prev.copy(camera.position)
   camera.updateMatrixWorld()
   clip.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   for(let {mesh,num,mat,tint,boxes} of entries){
    if(!mesh.parent.visible)continue
    let n=0
    const dst=mesh.instanceMatrix.array,colors=mesh.instanceColor?.array
    for(let j=0;j<num;j++){
     const b=boxes[j],d=b.center.distanceToSquared(prev)
     if(d>41**2||d>27**2&&b.radius<1.12||!clip.intersectsSphere(b))continue
     for(let i=0;i<16;i++)dst[n*16+i]=mat[j*16+i]
     if(tint)for(let i=0;i<3;i++)colors[n*3+i]=tint[j*3+i]
     n++
    }
    mesh.frustumCulled=false
    mesh.count=n
    if(!n)continue
    for(let [attr,stride] of [[mesh.instanceMatrix,16],[mesh.instanceColor,3]])if(attr){
     attr.clearUpdateRanges();attr.addUpdateRange(0,n*stride);attr.needsUpdate=true
    }
   }
 }
}
