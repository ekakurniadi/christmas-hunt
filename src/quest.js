import {group,v,TAU,PI,R,wrap,put,glow,place,clamp,mix,range,worldPos,ball,rod,box,tip,line,profile,metal,ring,star,lit,batch} from './engine.js'
import {gifts,gold,red,green,colors,buildings,trails} from './world.js'
import {sleighModel} from './people.js'
const clues=[
 ['Bintang Fajar',-2.47,12.25,'Di jalan besar dekat Resto Luna.'],
 ['Lonceng Salju',-5.43,5.77,'Di dekat boneka salju depan Pâtisserie Noël.'],
 ['Bola Kaca',5.6,1.16,'Di sisi pohon besar, dekat Café Belle.'],
 ['Tongkat Permen',-5.7,-3.46,'Di antara perosotan dan pohon besar.'],
 ['Bola Biru',-7.24,-12.41,'Di kaki tangga perosotan.'],
 ['Bola Merah',5.76,-6.64,'Di dekat boneka salju utara.'],
 ['Tetes Es',.72,-19.3,'Di jalan antara toko mainan dan perpustakaan.'],
 ['Keping Salju',-5.37,21.35,'Di cemara kecil setelah Resto Luna.'],
 ['Bola Ungu',6.38,18.12,'Di samping kereta rusa.'],
 ['Bintang Kutub',-1.39,-95,'Di tengah lorong, di samping tumpukan kado.'],
 ['Bola Mawar',-1.51,191,'Di samping keluarga boneka salju, di seberang planet.'],
 ['Bola Zamrud',-1.02,90,'Di cemara besar di antara dua barisan pohon.'],
 ['Kue Jahe',-2,3.66,'Di bawah jendela lantai dua.',0,1],
 ['Lonceng Emas',1.29,-3.64,'Di dekat meja makan belakang.',1,0],
 ['Kristal Emas',-2.48,-3.16,'Di dekat perapian lantai satu.',2,0],
 ['Bintang Merah',1.86,3.43,'Di lantai dua, di dekat pagar tangga.',3,1],
 ['Surat Harapan',-1.32,-3.72,'Di ruang baca lantai dua.',4,1],
 ['Bola Emas',-3.37,2.86,'Di belakang rak mainan lantai satu.',5,0],
 ['Bintang Ungu',1.69,-2.94,'Di dekat perapian lantai dua.',6,1],
 ['Cangkir Kakao',-1.37,-3.03,'Di dekat meja roti lantai satu.',7,0]
]
const symbols=['star','bell','bauble','candy','bauble','bauble','gem','flake','bauble','star','bauble','bauble','cookie','bell','gem','star','letter','bauble','star','mug']
export const items=clues.map(([name,x,z,hint,room,floor=0],i)=>({name,icon:symbols[i],x,z,room,y:3.42*floor,hint,id:i,got:false,area:room!=null?buildings[room].name:Math.abs(z)>46?trails.find(a=>a.z===z).name:z<-14?'Jalan Utara':z>16?'Jalan Selatan':'Alun-Alun',floor}))
export const amount=()=>items.filter(b=>b.got).length
function decoration(p,i){
 const c=({0:0xffa31f,2:0x87ddfa,10:0xe35b98})[i]??[0xb90722,0x0c9494,0xfc9d16,0x882eb3,0x1b65df][i%5]
 if(i===1||i===13){
   profile(p,metal(i===1?0xe8f6ff:gold),'bell',[[0,-.16],[.214,-.16],[.214,-.125],[.149,-.065],[.128,.089],[.11,.138],[.062,.182],[0,.192]])
   rod(p,red,0,-.105,0,.191,.025)
   ball(p,metal(red),0,-.179,0,.06)
 }else if(i===3){
   for(let j=0;j<14;j++){
    const at=u=>u<9?[-.098,-.253+u*.046,0]:[-.098*Math.cos((u-9)*.628),.161+.098*Math.sin((u-9)*.628),0]
    line(p,j%2?red:0xfffbed,at(j),at(j+1),.051)
   }
 }else if(i===6||i===14){
   tip(p,metal(i===6?0x38baca:gold),0,.04,0,.17,.316)
   tip(p,metal(0x72e8ff),0,-.191,0,.17,.153).rotation.z=PI
 }else if(i===7){
   for(let j=0;j<6;j++){
    const ray=group(p)
    ray.rotation.z=TAU*j/6
    line(ray,lit(0xffe495),[0,0,0],[0,.249,0],.018)
    for(let s of [-1,1])line(ray,lit(gold),[0,.119,0],[s*.075,.207,0],.016)
   }
 }else if(i===12){
   const dough=metal(0xcb6c2b)
   ball(p,dough,0,.124,0,.108);ball(p,dough,0,-.045,0,.103,.124,.079)
   for(let s of [-1,1]){
    line(p,dough,[0,0,0],[s*.192,.04,0],.053)
    line(p,dough,[0,-.08,0],[s*.118,-.25,0],.056)
    ball(p,0xfffedd,s*.042,.139,.099,.016)
    ball(p,red,0,-.043+s*.039,.08,.019)
   }
 }else if(i===16){
   box(p,0xffe9c4,0,0,0,.446,.304,.059)
   for(let x of [-.22,.22])line(p,metal(gold),[x,.148,.041],[0,-.036,.041],.016)
   ball(p,metal(red),0,0,.049,.068,.068,.018)
 }else if(i===19){
   rod(p,metal(red),0,0,0,.152,.262)
   ring(p,metal(gold),.162,0,0,.09,.023)
   for(let y of [-.12,.12])rod(p,gold,0,y,0,.159,.023)
   for(let j=0;j<4;j++)ball(p,0xffebc1,.071*Math.cos(j*2),.148,.07*Math.sin(j*2),.074)
 }else if(i%3===0){
  star(p,metal(c),0,0,0,.277)
  for(let s of [-1,1])star(p,lit(0xffdb70),0,0,s*.045,.164)
 }else{
  ball(p,metal(c),0,0,0,.201,i%3===1?.22:.19,.201)
  for(let y of [-.084,.084])ring(p,metal(gold),0,y,0,.188,.014).rotation.x=PI/2
  for(let k=0;k<6;k++){
    let a=TAU*k/6
    star(p,lit(0xffe999),.204*Math.sin(a),0,.204*Math.cos(a),.045).rotation.y=a
  }
 }
 rod(p,metal(gold),0,.203,0,.062,.075)
 ring(p,metal(gold),0,.287,0,.056,.014)
 glow(p,.058,.176,.157,0xffb034,1.19,.73)
}
export function quest(scene){
 const layer=group()
 for(let b of items){
   b.obj=group(layer)
   b.jewel=group(b.obj)
   decoration(b.jewel,b.id)
   b.shine=group(b.obj)
   for(let i=0;i<7;i++){
    let a=TAU*i/7
    glow(b.shine,.315*Math.cos(a),.438*Math.sin(2*a),.334*Math.sin(a),0xffe27e,.296,1.29)
   }
   const f=(b.id+.3)/20,a=TAU*4.68*f,r=3.41*(1-f*.87)
   b.finish=v(r*Math.sin(a),1.34+8.24*f,r*Math.cos(a))
 }
 const sleigh=group(layer),fly=sleighModel(sleigh,true),drops=[]
 for(let j=0;j<13;j++){
  let obj=group(layer)
  gifts(obj,0,0,0,.66,[green,red,0x1252a3][j%3])
  glow(obj,0,.94,0,gold,1.46,.94)
  drops.push({obj,x:mix(-6,6,j/12),z:4.1+Math.sin(j*1.2)*1.74})
 }
 const spark=group(layer)
 for(let k=0;k<160;k++){
  let a=TAU*k/160,r=range(1.5,5.88)
  glow(spark,Math.cos(a)*r,range(2.52,11.82),Math.sin(a)*r,gold,range(.12,.54),1.2)
 }
 const draw=batch(scene,layer,true)
 return function(t,game){
  const {room,final,done,player}=game
  for(let b of items){
    let o=b.obj
    o.visible=room?.id===b.room&&!b.got||!room&&b.got&&(final>=0||done)
    if(!o.visible)continue
    if(!b.got){
      let y=b.y+1.04+Math.sin(t*2+b.id)*.098
      if(room)o.position.set(b.x,y,b.z)
      else put(o,b.x,b.z,y)
      b.jewel.rotation.y=t*1.75;b.shine.rotation.y=t*-1.2;b.shine.visible=true
    }else{
      let u=done?1:clamp((final-b.id*.205)/2.855,0,1),d=u*u*(3-2*u)
      let a=u*TAU+b.id*.2
      const {x,y,z}=b.finish
      o.position.set(mix(0,x,d)+Math.sin(a)*3.2*Math.sin(u*PI),R+mix(.25,y,d)+1.7*Math.sin(PI*u),mix(11,z,d)+Math.sin(u*PI)*Math.cos(a)*2.3)
      b.jewel.rotation.y=d*TAU*2;o.quaternion.identity()
      b.shine.visible=u<1;b.shine.rotation.y=t*2
    }
  }
  sleigh.visible=!room&&final>=6.9&&final<=17.15
  spark.visible=!room&&final>1&&final<16
  spark.position.set(0,R,0);spark.rotation.y=t*1.38
  if(sleigh.visible){
    const f=(final-7)/10
    sleigh.position.set(-17+31*f,R+9.65+Math.sin(f*PI*2)*.51,7.1)
    sleigh.rotation.set(.71,-PI/2,0);sleigh.scale.setScalar(1.05);fly(t*6.8)
  }
  drops.forEach(({obj,x,z},i)=>{
   let s=clamp((final-10.5-i*.319)/2.125,0,1)
   obj.visible=!room&&(s>0||done)
   if(obj.visible){
    put(obj,x,done?z:mix(6.57,z,s),done?0:9.64*(1-s*s),s*4)
   }
  })
  draw()
 }
}
