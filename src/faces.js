import {T,group,v,shape,obj,ball,ring,paint,lit} from './engine.js'

const tones=[0xffc194,0xffcd9f,0xb86b49,0xffcaa5,0xe79a68,0xd18b59,0xf9b887,0xf6b78b]
const locks=[0x65332a,0x241720,0x331c1a,0xbdb1a3,0x774028,0x632e1c,0x21171a,0xefe0cb]
const variants=[0x703827,0xae6032,0x523324,0xe6b868,0x3e2827,0x22171a,0x8a4321,0xd9ab6e]
const rx=.148,ry=.159,rz=.143
const round=new T.SphereGeometry(1,16,10)
// Keep the smile and brows resting on the curved face from every viewing angle.
function surface(x,y){
 return .036+rz*Math.sqrt(Math.max(.01,1-(x/rx)**2-((y+.005)/ry)**2))
}
function cheeks(){
 const sphere=new T.SphereGeometry(1,28,18),pos=sphere.attributes.position
 const colors=new T.BufferAttribute(new Float32Array(pos.count*3),3)
 for(let i=0;i<pos.count;i++){
  const x=Math.abs(pos.getX(i)),y=pos.getY(i)
  const blush=Math.exp(-(((x-.55)/.24)**2+((y+.245)/.158)**2))*Math.max(0,pos.getZ(i))
  colors.setXYZ(i,1+blush*.29,1-blush*.62,1-blush*.43)
 }
 sphere.setAttribute('color',colors)
 return sphere
}
function detail(p,name,color,pts,r){
 const geo=shape(name,()=>{
  const points=pts.map(([x,y])=>v(x,y,surface(x,y)+.002))
  return new T.TubeGeometry(new T.CatmullRomCurve3(points),10,r,6,false)
 })
 return obj(p,geo,color,0,0,0)
}
export function face(head,id,kid,santa){
 const type=id%8,elder=!kid&&(type===7||type===3),long=type<4
 const hair=santa?0xffedd3:elder||id<8?locks[type]:variants[(id+Math.floor(id/8)*3)%8]
 const skin=tones[type],brow=elder?0x7a5340:0x522d24
 const color=new T.Color(skin).lerp(new T.Color(0xdd4b36),.33)
 const warm=color.getHex()
 const f=group(head)
 f.scale.x=kid?1.035:1+(id%3-1)*.027
 const base=obj(f,shape('cheeks',cheeks),paint('skin',{vertexColors:true,shininess:8,specular:0x14100c}),0,-.005,.036,rx,ry,rz)
 base.tint=skin
 ball(f,hair,0,.014,-.037,.158,.171,.153)
 const eyes=[]
 const specs=elder&&type===3||(!kid&&[9,18,29,51,54].includes(id))
 for(const side of [-1,1]){
  ball(f,skin,side*.144,-.017,.019,.029,.043,.029)
  ball(f,warm,side*.155,-.017,.039,.014,.023,.009)
  if(long){
   ball(f,hair,side*.133,-.065,-.009,.048,.166,.102).rotation.z=side*.13
   ball(f,hair,side*.132,-.025,.071,.026,.112,.042).rotation.z=side*.1
   if(kid)ball(f,hair,side*.168,-.117,-.029,.06,.082,.065)
  }
  const bang=ball(f,hair,side*.096,.074,.101,.052,.029,.049)
  bang.rotation.z=-side*.53
  const x=side*.057,y=kid?-.009:-.004
  const eye=group(f,x,y,surface(x,y)+.002)
  eye.rotation.y=side*.35
  const size=kid?1.1:1
  obj(eye,round,0x27191c,0,0,0,.017*size,.023*size,.009)
  ball(eye,lit(0xfff8df),-.004,.008,.008,.0048)
  eyes.push(eye)
  detail(f,'brow'+side,brow,[[side*.033,.036],[side*.056,.044],[side*.079,.039]],.0049)
  if(specs)ring(f,0x75462b,side*.054,-.004,.181,.043,.0045).rotation.y=side*.25
  if(!kid&&(type===5||type===7)){
   ball(f,hair,side*.107,-.071,.073,.044,.077,.058).rotation.z=-side*.48
   ball(f,hair,side*.058,-.11,.093,.069,.043,.039)
  }
 }
 if(specs)ball(f,0x75462b,0,0,.19,.015,.004,.004)
 const fringe=ball(f,hair,-.047,.087,.131,.065,.027,.027)
 fringe.rotation.z=.28
 obj(f,round,warm,0,-.034,.174,elder?.024:.019,.016,.019)
 detail(f,'smile',0x65291e,[[-.047,-.059],[-.03,-.073],[0,-.08],[.03,-.073],[.047,-.059]],.006)
 for(let s of [-1,1])ball(f,0x65291e,.047*s,-.059,surface(.047,-.059)+.002,.006)
 return eyes
}
