import {T,PI,TAU,R,loop,rand,range,pick,v,group,place,plane,box,tip,ball,rod,line,profile,ring,star,shadow,glow,bulb,tex,canvasMap,paint,lit,metal,batch,clamp,mix,wrap} from './engine.js'
export const gold=0xffbb4d,red=0xbe1431,green=0x175744,ice=0xc8ddfa
export const colors=[0xffdf7d,0xff4642,0xffcb66,0x68e6ff,0xff5988,0xffcf58,0x99ffaf]
const wire=0x322638,cream=0xfff4cd, dark=0x261b22
export const buildings=[],blocks=[],spots=[]
export const slide={x:-8.56,z:-9.81},sleigh={x:5.15,z:18.8}
export const kinds={
 bakery:['Pâtisserie Noël',0,'bake'],maison:['Café Belle',.29,'bake'],luna:['Resto Luna',0,'bake'],cacao:['Café Cacao',0,'bake'],
 red:['Pondok Merah',0,'fire'],chalet:['Rumah Cemara',0,'fire'],library:['Perpustakaan',0,'books'],toy:['Toko Mainan',0,'toys']
}
// Centers in meters along the globe. The street runs all the way around the equator.
const rows=[
 ['bakery',-11.9,7],['maison',11.9,7],['chalet',-16.2,-2.6],['red',13.7,-2.6],
 ['library',-12.4,-18.5],['toy',12.4,-18.5],['luna',-11.9,16.5],['cacao',11.9,16.5],
 ['red',-12.2,26.6],['chalet',12.2,26.6],['maison',-12.6,-28.6],['luna',12.6,-28.6],
 ['toy',-12,37.6],['library',12,37.6],['bakery',-12,-39],['cacao',12,-39]
]
for(let [i,[key,x,z]] of rows.entries()){
 let sign=Math.sign(x),w=8.8,d=8.25
 buildings.push({key,x,z,id:i,w,d,sign,yaw:-sign*PI/2,doorX:x-sign*d/2,doorZ:z+sign*w*kinds[key][1],name:kinds[key][0]})
 blocks.push({x,z,w:d/2+.24,d:w/2+.24})
}
export const gifts=(p,x,y,z,s,c=red,r=gold)=>{
 let a=group(p,x,y,z);a.scale.setScalar(s);a.rotation.y=range(-.36,.36)
 box(a,c,0,.39,0,1,.78,1);box(a,c,0,.78,0,1.05,.13,1.05)
 box(a,r,0,.43,0,.17,.87,1.078);box(a,r,0,.43,0,1.078,.87,.17)
 for(let side of [-1,1]){
 let bow=ring(a,r,side*.16,.95,0,.15,.039);bow.scale.y*=.56;bow.rotation.z=side*.52
 }
 return a
}
export function pine(p,h,ornate=false,hero=false){
 let scale=h/10
 const tree=group(p);tree.scale.setScalar(scale)
 const leaf=paint('needles',{map:tex.bough,alphaTest:.46,side:T.DoubleSide,color:ornate?0xffe9c8:0xd2e8ff},true)
 const darkGreen=0x122e2d
 rod(tree,0x452e25,0,1.5,0,.34,3)
 let layers=hero?24:ornate?12:9
 for(let i=0;i<layers;i++){
  let f=i/layers, y=.56+f*9,r=(1-f)**.88*2.85+.09
  tip(tree,darkGreen,0,y+1.17,0,r*.76,2.41)
  let n=Math.round((hero?18:10)-f*5)
  for(let j=0;j<n;j++){
   let a=TAU*(j/n+i*.381)+rand()*.1
   const rad=r*range(.68,.82)
   const l=plane(tree,leaf,Math.sin(a)*rad,y+.58+rand()*.27,Math.cos(a)*rad,r*range(.67,.95)+.2,(r*.48+.64)*range(.9,1.3))
   l.rotation.set(-.75+range(-.17,.23),a,range(-.17,.17),'YXZ')
  }
 }
 if(!ornate)return
 let n=hero?528:105
 for(let i=0;i<n;i++){
  let f=i/n,y=1+f*8.78,a=f*TAU*(hero?12:6),r=(1-f)**.88*2.94+.14
  let x=Math.sin(a)*r,z=Math.cos(a)*r
  let c=pick([0xffbf40,0xffc24e,0xffbc43,0xffd778,0xffe69a,0xff9b43])
  bulb(tree,x,y+.15*Math.cos(5*a),z,c,(hero?.45:.26)*Math.max(.32,scale),1.04)
 }
 for(let i=0;i<(hero?370:52);i++){
  let f=rand(),y=1+f*8.7,a=rand()*TAU,r=(1-f)**.88*range(2.45,3.1)+.14
  let x=Math.sin(a)*r,z=Math.cos(a)*r
  if(i%3===0){
    let c=pick([0xc01122,0xeb1220,0xba0621,0xffb12e,0xffcc5e,0xe8c680])
    ball(tree,metal(c),x,y,z,(1-f*.47)*range(.095,.175))
  }else bulb(tree,x,y,z,pick(colors),(hero?.68:.33)*Math.max(.5,scale),1.05)
 }
 let top=star(tree,lit(0xffeb90),0,10.17,0,.59)
 if(hero)top.rotation.y=.1
 star(tree,lit(0xffd250),0,10.17,0,.58).rotation.y=PI/2
 glow(tree,0,10.16,.24,gold,h*.26,1.4)
 glow(tree,0,10.2,.24,0xffb036,h*.53,.55)
}
function streetlamp(p){
 let brass=metal(0xc78b3e),iron=0x212332
 profile(p,iron,'post',[[.24,0],[.24,.15],[.18,.23],[.165,.56],[.105,.65],[.062,2.61],[.13,2.72],[.12,2.77]])
 for(let y of [.19,.64,2.62,2.81])rod(p,brass,0,y,0,y>.7?.125:.187,.057)
 let cage=group(p,0,2.8,0);cage.rotation.y=.3
 box(cage,lit(0xffe7a2),0,.36,0,.365,.62,.365)
 for(let a of [-1,1])for(let b of [-1,1])line(cage,iron,[a*.16,.03,b*.16],[a*.224,.68,b*.224],.025)
 for(let y of [.02,.675])box(cage,iron,0,y,0,.5,.07,.5)
 tip(cage,iron,0,.82,0,.397,.28);tip(cage,ice,0,.85,0,.39,.26)
 ball(cage,brass,0,1.035,0,.075,.11,.075)
 glow(cage,0,.36,0,0xffb450,2.7,.68)
 for(let i=0;i<4;i++)glow(cage,.24*Math.sin(i*1.571),.33,.24*Math.cos(i*1.571),0xffc256,1.3,.69)
 wreath(p,0,2.24,.12,.33)
 shadow(p,0,0,1.25,.96)
}
function wreath(p,x,y,z,r){
 let g=group(p,x,y,z)
 ring(g,0x134432,0,0,0,r,r*.23)
 for(let j=0;j<22;j++){
 let a=j*TAU/22,s=Math.sin(a),c=Math.cos(a)
 ball(g,pick([0x16492a,0x1b5139,0x226046]),s*r,c*r,.04,r*.32,r*.25,r*.27)
 if(j%3===1)ball(g,metal(red),s*r,c*r,.125,r*.125)
 if(j%2===1)bulb(g,s*r,c*r,.145,gold,.2,1.2)
 }
 for(let a of [-1,1]){
  ball(g,red,r*.25*a,r*.97,.14,r*.33,r*.23,r*.15).rotation.z=.3*a
  box(g,red,a*r*.17,r*.65,.14,r*.2,r*.65,.07).rotation.z=.43*a
 }
}
function house(p,b){
 let {w,d,key}=b,h=6.93,face=d/2
 box(p,0x482728,0,h/2-.2,0,w,h+.35,d)
 plane(p,key,0,h/2-.067,face+.017,w,h+.134)
 plane(p,b.id%2?'chalet':'red',0,h/2-.08,-face-.02,w,h+.16).rotation.y=PI
 for(let side of [-1,1]){
   let f=plane(p,b.id%2?'red':'chalet',side*(w/2+.018),h/2-.07,0,d,h+.14)
   f.rotation.y=side*PI/2
   box(p,0x37201c,side*w*.494,h*.5,face+.06,.135,h+.32,.18)
   let roof=group(p,side*w*.258,h+1.53,0)
   roof.rotation.z=-side*.617
   box(roof,0x4e2e27,0,0,0,w*.673,.29,d+1.1)
   box(roof,ice,0,.22,0,w*.681,.27,d+1.17)
   for(let j=0;j<=27;j++){
    let t=(j/27-.5)*w*.676
    bulb(roof,t,-.05,face+.64,j%5===0?0xff6634:0xffbf4e,.46)
    if(j%2===0)tip(roof,0xc3d5ea,t,.01,face+.562,.037,rand()*.48+.27).rotation.z=PI
   }
 }
 box(p,0x78382f,-2.4,h+1.2,-2.8,.86,3.5,.83)
 box(p,ice,-2.4,h+2.98,-2.8,.96,.2,.93)
 for(let i=0;i<18;i++){
   let width=(18-i)/18*w
   box(p,i%2?0x663726:0x573529,0,h+i*.18,0,width,.19,d)
 }
 for(let side of [-1,1]){
   let g=group(p,0,h+1.21,side*(face+.07));g.rotation.y=side<0?PI:0
   ball(g,0x311d19,0,0,0,.78,.78,.08);ball(g,lit(0xffcb69),0,0,.056,.71,.71,.07)
   for(let j=0;j<4;j++)box(g,0x543025,0,0,.141,.055,1.39,.06).rotation.z=j*PI/4
   ring(g,0x693224,0,0,.123,.73,.068)
   glow(g,0,0,.21,0xffae48,2.4,.38)
 }
 for(let i=0;i<=42;i++){
   let x=(i/42-.5)*w,y=h-.19-.36*Math.abs(Math.cos(i/42*3*PI))
   bulb(p,x,y,face+.14,i%3?0xffc853:pick(colors),.42)
   if(i%2===0)bulb(p,x,3.44+.13*Math.cos(i/42*6*PI),face+.21,0xffc85e,.39)
 }
 for(let k of [-1,1]){
  for(let i=0;i<4;i++)ball(p,ice,k*(w*.47-i*.29),-.035,face+.16,.61,.32,.48)
  let g=group(p,k*3.72,0,face+.52)
  rod(g,0x502f2c,0,.17,0,.32,.47)
  pine(g,range(1.48,2.13),true)
 }
 glow(p,-2,1.7,face+.28,gold,4,.21);glow(p,2,1.7,face+.28,gold,4,.21)
}
function cable(top,points,spacing=.29,decor=true){
 let prev,l=0
 for(let i=0;i<points.length;i++){
  let a=points[i]
  if(prev){
    let d=v(...prev).distanceTo(v(...a))
    line(top,wire,prev,a,.012)
    for(;l<d;l+=spacing){
     let t=l/d
     const x=mix(prev[0],a[0],t),y=mix(prev[1],a[1],t),z=mix(prev[2],a[2],t)
     bulb(top,x,y-.036,z,decor?pick(colors):0xffc35b,.53,1.08)
    }
    l-=d
  }
  prev=a
 }
}
function arch(top,z,sag=1.4){
 const p=place(top,0,z)
 for(let j=0;j<2;j++){
  const path=[]
  for(let i=-10;i<=10;i++){
   let t=i/10
   path.push([t*8.9,6.38-(1-t*t)*(sag-j*.66),j*.28])
  }
  cable(p,path,j?.19:.39,!j)
 }
 for(let i=-3;i<=3;i++){
  if(z===9.78&&i===0)continue
  let x=i*2.22,y=6.38-(1-(i/4)**2)*sag,l=i%2?.36:.6
  line(p,wire,[x,y,0],[x,y-l,0],.009)
  star(p,lit(i%2?0xffcd50:0xffed98),x,y-l,0,i%2?.144:.245)
  glow(p,x,y-l,.04,0xffbb4b,i%2?.73:1.22,.8)
 }
}
function ground(scene){
 const g=new T.SphereGeometry(R,200,122)
 let pos=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<pos.count;i++){
   let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   uv.setXY(i,Math.asin(clamp(x/R,-1,1))*R,Math.atan2(z,y)*R)
 }
 // Unwrap the longitude around the seam on the back of the planet.
 const geo=g.toNonIndexed(),u=geo.attributes.uv
 for(let i=0;i<u.count;i+=3){
  let ys=[u.getY(i),u.getY(i+1),u.getY(i+2)]
  if(Math.max(...ys)-Math.min(...ys)>loop/2)for(let j=0;j<3;j++)if(ys[j]<0)u.setY(i+j,ys[j]+loop)
 }
 const t=canvasMap(1536,2048,(c,w,h)=>{
  c.fillStyle='#7092c5';c.fillRect(0,0,w,h)
  c.translate(w/2,h/2);c.scale(16,-16)
  function pool(x,z,dx,dz,col,outer){
    c.save();c.translate(x,z);c.scale(dx,dz)
    let a=c.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,col);a.addColorStop(.48,outer);a.addColorStop(1,'transparent')
    c.fillStyle=a;c.fillRect(-1,-1,2,2);c.restore()
  }
  for(let h of buildings){
    pool(h.x,h.z,9,8,'#20192e','#302b45')
    pool(h.doorX,h.z,5.7,6.8,'#ffcd87','#ec9d59bb')
  }
  for(let q of spots)pool(q.x,q.z,5.2,5.2,'#ffe3a0','#f2ac71ae')
  pool(0,0,8,8,'#ffcd57','#fbaf63dd')
  pool(0,0,4.2,4.2,'#211d26','#26172cda')
  for(let b of blocks)if(b.r)pool(b.x,b.z,b.r*1.6,b.r*1.4,'#252249','#28284fc0')
 })
 // Surface shading combines soft pools of light and two scales of actual trampled snow.
 t.colorSpace=T.NoColorSpace;tex.snow.colorSpace=T.NoColorSpace
 let mat=new T.ShaderMaterial({uniforms:{albedo:{value:tex.snow},lighting:{value:t}},
 vertexShader:'varying vec2 coord;varying float depth;void main(){coord=uv;vec4 p=modelViewMatrix*vec4(position,1.);depth=-p.z;gl_Position=projectionMatrix*p;}',
 fragmentShader:'uniform sampler2D albedo;uniform sampler2D lighting;varying vec2 coord;varying float depth;void main(){vec2 a=coord;float r=texture2D(albedo,mat2(.83,-.56,.56,.83)*a/6.25).r;float g=texture2D(albedo,a/3.7).g;vec3 c=texture2D(lighting,a/vec2(96.,128.)+.5).rgb;float path=1.-smoothstep(3.8,6.1,abs(a.x)+r*1.9);float snow=mix(.58+r*.28+g*.24,.17+pow(g,1.65)*1.15+r*.16,path);vec3 col=c*snow+vec3(.045,.046,.094)+.12*smoothstep(.85,.97,r);gl_FragColor=vec4(mix(col,vec3(.25,.38,.63),smoothstep(12.,45.,depth)*.72),1.);}'})
 scene.add(new T.Mesh(geo,mat))
}
export function snowman(p){
 for(let [y,r] of [[.42,.51],[1,.388],[1.49,.302]])ball(p,0xe7f4ff,0,y,0,r)
 for(let a of [-1,1]){
  ball(p,dark,a*.108,1.54,.28,.033)
  line(p,0x673619,[a*.28,1.04,0],[a*.72,1.45,0],.03)
  line(p,0x673619,[a*.55,1.28,0],[a*.53,1.53,0],.024)
 }
 for(let i=0;i<3;i++)ball(p,dark,0,.82+i*.16,.387,.043)
 for(let i=-2;i<=2;i++)ball(p,dark,i*.048,1.36+i*i*.011,.27,.014)
 tip(p,0xff6500,0,1.47,.4,.055,.31).rotation.x=PI/2
 rod(p,dark,0,1.9,0,.24,.43);rod(p,dark,0,1.74,0,.345,.05)
 rod(p,red,0,1.815,0,.25,.101);rod(p,ice,0,2.13,0,.24,.039)
 rod(p,red,0,1.262,0,.33,.137);box(p,red,.16,1.07,.346,.134,.49,.065)
 shadow(p,0,0,1.9,1.36)
}
export function slideHeight(t){return .21+2.98*(1-t*t*(3-2*t))}
function chute(p){
 for(let j=0;j<20;j++){
  let a=slideHeight(j/20),b=slideHeight((j+1)/20),z=j*.36
  let board=box(p,0xa7e0f5,0,(a+b)/2-.08,z+.18,1.8,.18,Math.hypot(b-a,.36)+.04)
  board.rotation.x=Math.atan2(a-b,.36)
  for(let s of [-.9,.9]){
   line(p,0xbf1f36,[s,a+.14,z],[s,b+.14,z+.36],.12)
   if(j%2===0)bulb(p,s,a+.26,z,gold,.44)
  }
 }
 for(let s of [-.83,.83]){
  for(let k of [0,-1.8]){
    rod(p,red,s,2.93,k,.088,6)
    for(let y=0;y<5;y+=.34)rod(p,cream,s,y,k,.095,.16)
  }
  line(p,gold,[s,4,-1.8],[s,4,0],.06)
 }
 box(p,0x803b25,0,3.09,-.89,1.9,.2,1.87)
 for(let i=0;i<12;i++)box(p,0x9f5735,0,3-i*.264,-1.95-i*.225,1.5,.165,.28)
 tip(p,red,0,5.76,-.9,1.85,1.96);tip(p,ice,0,5.98,-.9,1.55,1.64)
 star(p,lit(gold),0,6.95,-.9,.4);glow(p,0,6.95,-.72,gold,1.9)
}
export const snowPeople=[[-4.73,6.87],[5.43,-5.5],[-6.49,-14.36]]
export const pines=[]
export function outdoors(scene){
 const main=group()
 buildings.forEach(b=>house(place(main,b.x,b.z,0,b.yaw),b))
 for(let side of [-1,1]){
  for(let z of [-42,-33.6,-23.62,-14.3,-.48,9.47,18.89,29.7,40]){
   let x=side*5.99
   spots.push({x,z});blocks.push({x,z,r:.36})
   streetlamp(place(main,x,z,0,side<0?.31:-.31))
  }
  for(let i=0;i<12;i++){
    let q=place(main,side*6.8,-50+i*8.6),path=[]
    for(let j=0;j<17;j++){
     let t=j/16
     path.push([0,5.76-3.5*t*(1-t),t*8.6])
    }
    cable(q,path,.25,i%2===0)
  }
 }
 for(let z of [-39,-29,-17,-7.2,9.78,18.8,29,38])arch(main,z,z===9.78?1.16:1.43)
 const big=place(main,0,0)
 pine(big,10.82,true,true)
 blocks.push({x:0,z:0,r:3.26})
 for(let i=0;i<30;i++){
  let a=i*TAU/30,d=range(2.21,3.08)
  gifts(big,d*Math.sin(a),-.054,d*Math.cos(a),range(.53,1.04),pick([0x973528,red,0x006b58,0x133673,0xe2b164]),pick([cream,gold]))
 }
 for(let [x,z] of snowPeople){snowman(place(main,x,z,0,.44));blocks.push({x,z,r:.72})}
 chute(place(main,slide.x,slide.z));blocks.push({x:slide.x,z:slide.z+1.6,w:1.12,d:6})
 // Small hills of snow and a grove encircle the village.
 for(let [x,z,h] of [[-6.94,2.06,4.25],[6.82,2.27,4.36],[-5.86,-11.86,6.8],[6.4,-10.6,6],[-6.87,21.45,4],[6.76,21.62,4.8],[-7,32,4.1],[7,32,4],[-5,-33,6],[5,-32,5]]){
  pine(place(main,x,z),h,true);blocks.push({x,z,r:h*.235})
 }
 for(let side of [-1,1])for(let i=0;i<100;i++){
   let x=side*range(6.59,7.48),z=range(-42,42)
   if(buildings.some(b=>b.sign===side&&Math.abs(b.doorZ-z)<1.62))continue
   let p=place(main,x,z)
   ball(p,pick([0xbbcdea,0xa4bfeb,0xcedeef]),0,-.17,0,range(.48,1.2),range(.24,.53),range(.69,1.7))
 }
 batch(scene,main)
 for(let j=0;j<12;j++){
  let grove=group()
  for(let k=0;k<46;k++){
   let z=(j+rand())/12*loop-loop/2,x=range(-R*1.53,R*1.53),h=range(3.8,11)
   if(Math.abs(x)<8||Math.abs(x)<20&&Math.abs(z)<49)continue
   if(k<30&&Math.abs(z)<52)x=Math.sign(x)*range(19.7,32)
   if(pines.some(a=>Math.hypot(a.x-x,a.z-z)<3.2))continue
   let p=place(grove,x,z)
   pine(p,h,Math.abs(x)<12&&k%2===0)
   pines.push({x,z,r:h*.16});blocks.push({x,z,r:h*.16})
  }
  if(j<5||j>=7)for(let i=0;i<6;i++){
   const z=(j+i/6)/12*loop-loop/2
   for(let side of [-1,1]){
    let p=place(grove,side*5.95,z)
    rod(p,0x324264,0,.69,0,.07,1.38);ball(p,lit(cream),0,1.55,0,.168);glow(p,0,1.63,.12,gold,1.72)
   }
  }
  const sector=group(scene);sector.longitude=((j+.5)/12-.5)*loop;scene.sectors??=[];scene.sectors.push(sector);batch(sector,grove)
 }
 outposts(scene)
 ground(scene)
}
export const trails=[
 {name:'Lorong Bintang',z:-95,side:1},
 {name:'Taman Lentera',z:191,side:1},
 {name:'Hutan Aurora',z:90,side:1}
]
function outposts(scene){
 for(let [k,{z}] of trails.entries()){
  let src=group()
  for(let i=-5;i<=5;i++){
   for(let s of [-1,1]){
    let x=s*6.85,d=z+i*4
    const base=place(src,x,d)
    if(k===0){
     rod(base,metal(gold),0,2.61,0,.058,5.42)
     if(s===1){
      let p=place(src,0,d),a=[]
      for(let n=0;n<=28;n++){
       let u=n/14-1
       a.push([u*7.32,4.88+Math.sqrt(Math.max(0,1-u*u))*2.22,0])
      }
      cable(p,a,.25,i%2===0)
      star(p,lit(0xffd472),0,6.57,0,.42);glow(p,0,6.57,.09,gold,1.88)
     }
    }else if(k===1){
     const h=2.26+Math.sin(i*3+1)*.79
     rod(base,0x382132,0,h*.5,0,.078,h)
     let c=i%2===0?0xff5c37:0xffd34d
     ball(base,lit(c),0,h,0,.49,.635,.49)
     for(let j=-2;j<=2;j++)rod(base,0x902219,0,h+j*.22,0,.498*Math.sqrt(1-(j*.22/.636)**2),.037)
     glow(base,-s*.47,h,0,c,3.12,.96)
     if(i%2===0)gifts(base,-s*1,0,0,.92,red)
    }else{
     pine(base,5.61+Math.sin(i)*2.18,true)
    }
   }
  }
  let display=place(src,-3.31,z)
  if(k===0){
   for(let j=0;j<4;j++){
    let p=group(display,0,1.58+j*.42,0)
    p.rotation.y=j*.65
    star(p,lit(0xffef88),0,0,0,.662);glow(p,0,0,.12,gold,3.11)
   }
   for(let i=0;i<8;i++)gifts(display,Math.sin(i*.78)*.86,0,Math.cos(i*.78)*.86,.67,pick([red,green,0x2e649c]))
  }else if(k===1){
   for(let [j,x] of [-.96,0,.96].entries()){
    let doll=group(display,x,0,0)
    doll.rotation.y=1.06
    doll.scale.setScalar(j===1?.94:.67)
    snowman(doll)
   }
  }else{
   pine(display,6.6,true)
   for(let i=0;i<10;i++)gifts(display,Math.sin(i*.63)*1.83,0,Math.cos(i*.63)*1.83,.54,pick([red,green,0xe2bd65]))
  }
  const chunk=group(scene)
  chunk.longitude=z;scene.sectors.push(chunk)
  batch(chunk,src)
  blocks.push({x:-3.31,z,r:k===2?2.08:1.21})
 }
}
