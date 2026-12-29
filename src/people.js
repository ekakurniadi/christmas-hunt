import {face} from './faces.js'
import {T,PI,TAU,R,wrap,clamp,mix,v,rand,range,pick,group,place,put,glow,bulb,ball,rod,line,box,ring,plane,tip,metal,star,shadow,paint,lit,shape,tex,obj,profile,batch} from './engine.js'
import {red,green,gold,ice,snowPeople,slide,slideHeight,sleigh,gifts} from './world.js'
const shades=[0xb12238,0x007766,0xd68924,0x772a42,0x275589,0xb9442e,0x345246,0x202844,0x963541,0x48919a,0x845c48,0x315689,0x82509a]
const cream=0xffe5bb,boot=0x321f20
const cap=new T.SphereGeometry(1,18,11),brim=new T.CylinderGeometry(1,1,1,24)
export const people=[]
const names=['Clara','Mei','Rosa','Marta','Leo','Erik','Jun','Niklas','Elsa','Nina','Naomi','Ida','Bram','Klaus','Andre','Alf','Alma','Rin','Maya','Elin','Max','Marco','Yuki','Otto','Agnes','Lina','Mara','Anita','Finn','Ben','Kai','Peter','Pia','Mia','Ayla','Lily','Noah','Eli','Rio','Hans','Poppy','Noor','Amelia','Eva','Paul','Timo','Felix','Theo','Leni','Sari','Joy','Julia','Sven','Eric','Ari','Opa Noel','Hana','Lara','Ava','Sofia','Owen','Arlo','Dan','Hugo']
export function person(p,id,kid=false,festive=false,santa=false){
 let cast=id%8,female=cast<4
 let s=kid?range(.61,.77):female?range(.92,1.00):range(.969,1.08)
 let root=group(p),body=group(root),limbs=[]
 let coat=santa||festive?0xb71927:(id===0?0xba1b2c:pick(shades)),hat=festive?red:pick([coat,cream,red,0x163856]),pants=pick([0x26314c,0x34283d,0x161f2e,0x493734])
 let scarf=festive||id===0?cream:pick([0xefa025,cream,0x288273,0xdd1e33,0x81233d,0x1e8993])
 const fabric=paint('wool',{map:tex.wool,color:0xffe9ce,shininess:1})
 const trim=metal(0xcf913a)
 root.scale.setScalar(s)
 let pad=group(body)
 let fat=kid?1.12:(cast===7?1.21:1)
 if(female&&!kid)pad.scale.x=.96
 pad.scale.x*=fat;pad.scale.z*=fat
 profile(pad,coat,'coat',[[0,.55],[.234,.55],[.251,.58],[.244,.661],[.206,.92],[.19,.989],[.225,1.23],[.216,1.31],[.194,1.35],[.12,1.398],[0,1.41]],0,0,0,.8)
 if(kid||santa||id%3===0)rod(pad,kid||santa?cream:scarf,0,.588,0,.253,.052,.207)
 line(pad,santa?cream:coat,[0,.62,.196],[0,1.31,.181],santa?.035:.016)
 for(let i=0;i<4;i++)ball(pad,trim,.027,.705+i*.14,.195,.021,.021,.012)
 for(let a of [-1,1])box(pad,coat,.155*a,.796,.142,.098,.028,.041).rotation.z=a*.61
 if(santa||festive){
  rod(pad,boot,0,1.006,0,.204,.084,.171)
  box(pad,trim,0,1.006,.19,.095,.081,.036)
  for(let y of [1.15,1.23,1.31])box(pad,trim,0,y,.183,.273,.016,.018)
 }
 let neck=group(body,0,1.39,0)
 ball(neck,coat,0,-.021,-.123,.233,.167,.124)
 rod(neck,scarf,0,.015,0,.192,.152,.189).rotation.z=.064
 obj(neck,brim,(kid||id%2===0)?fabric:scarf,0,.056,.01,.2,.094,.19).rotation.z=-.071
 let tail=group(neck,.086,-.174,.206);tail.rotation.z=.147
 box(tail,scarf,0,0,0,.096,.357,.037)
 for(let k=0;k<3;k++)box(tail,kid?red:cream,0,-.15+k*.029,.02,.097,.012,.011)
 const head=group(body,0,kid?1.67:1.644,.003)
 head.scale.setScalar(kid?1.31:1.09)
 const eyes=face(head,id,kid,santa)
 if(festive&&!santa){
  rod(head,0x263455,0,.239,0,.168,.267)
  rod(head,trim,0,.157,0,.171,.034)
  ball(head,red,0,.434,0,.061,.107,.064)
  star(head,trim,0,.268,.171,.066)
 }else{
  obj(head,cap,santa?red:hat,0,.154,-.036,.174,.182,.181)
  obj(head,brim,santa?cream:fabric,0,.116,-.003,.181,.078,.187)
  let puff=ball(head,cream,0,.34,-.081,.071)
  if(kid){
   obj(head,brim,fabric,0,.194,-.03,.171,.056,.177)
   for(let i=0;i<3;i++)rod(pad,scarf,0,.621+i*.023,0,.249,.012,.205)
   for(let s of [-1,1])ball(pad,coat,s*.151,.808,.147,.072,.069,.038)
  }
  if(kid&&id%2===0){puff.position.x=.115;ball(head,cream,-.115,.333,-.081,.073)}
 }
 if(santa){
  head.scale.setScalar(1.32)
  ball(head,0xffefd4,0,-.211,.066,.149,.123,.101)
  tip(head,red,0,.369,0,.185,.441).rotation.z=.32
  ball(head,cream,-.128,.571,0,.069)
 }
 for(let a of [-1,1]){
  const leg=group(body,.111*a,.811,0),knee=group(leg,0,-.37,0)
  rod(leg,pants,0,-.176,0,.098,.382)
  ball(knee,pants,0,0,0,.098)
  rod(knee,pants,0,-.169,0,.082,.362)
  rod(knee,boot,0,-.269,0,.094,.233)
  rod(knee,kid?cream:0x594033,0,-.172,0,.099,.044)
  ball(knee,boot,0,-.37,.046,.106,.083,.163)
  const arm=group(body,.209*a*fat,1.298,0)
  arm.rotation.z=a*.112
  ball(arm,coat,0,-.11,0,.096,.197,.105)
  const elbow=group(arm,0,-.259,0)
  ball(elbow,coat,0,-.069,0,.085,.168,.09)
  rod(elbow,coat,0,-.187,0,.082,.142)
  rod(elbow,kid?fabric:scarf,0,-.236,0,.084,.052)
  ball(elbow,kid?scarf:boot,0,-.305,.006,.066,.09,.069)
  ball(elbow,kid?scarf:boot,-.041*a,-.288,.046,.032,.048,.031)
  if(festive)line(elbow,0xf5c073,[0,-.274,0],[-a*.15,-.5,-.085],.017)
  limbs.push({a,leg,knee,arm,elbow})
 }
 if(festive) {
  const drum=group(body,0,.971,.369)
  rod(drum,red,0,0,0,.213,.225)
  for(let y of [-.117,.117])rod(drum,trim,0,y,0,.223,.029)
  rod(drum,cream,0,.136,0,.209,.014)
  for(let k=0;k<8;k++){
   let a=k/8*TAU
   line(drum,gold,[.212*Math.sin(a),-.11,.212*Math.cos(a)],[.212*Math.sin(a+.37),.11,.212*Math.cos(a+.37)],.011)
  }
 }
 return {root,limbs,body,head,eyes,scale:s}
}
export function pose(model,t,step,wave=false,sit=false,play=false,march=false){
 let {body,head,limbs}=model
 body.position.y=Math.abs(Math.sin(t))*-.049*step+(play?-.12+.08*Math.sin(t):0)
 body.rotation.x=play?.37-.14*Math.sin(t):sit?-.15:.04*step
 head.rotation.set(.051*Math.sin(t*.49),.116*Math.cos(t*.47),.051*Math.sin(t*.812))
 for(let {a,leg,knee,arm,elbow} of limbs){
   let s=Math.sin(t)*a
   leg.rotation.x=sit?-1.35:s*step*.47
   knee.rotation.x=sit?.46:.052+Math.max(0,Math.cos(t)*a)*step*.69
   arm.rotation.x=play?-.95+s*.3:march?-.41:wave&&a===1?-.49:-s*step*.408
   arm.rotation.z=wave&&a===1?2.17+.17*s:a*.116
   elbow.rotation.x=wave&&a===1?-.5:play?-.398:march?-.92-s*.28:-.19-.081*s
 }
}
function reindeer(parent,x,z){
 let h=group(parent,x,0,z)
 let fur=0x854526,pale=0xc08656,white=0xfae2b9
 ball(h,fur,0,1.025,.05,.305,.391,.625)
 ball(h,pale,0,1.082,-.346,.292,.374,.326)
 ball(h,white,0,1.106,.665,.095,.171,.08).rotation.x=-.52
 let neck=group(h,0,1.32,-.513);neck.rotation.x=-.48
 ball(neck,pale,0,0,0,.213,.409,.227)
 ball(neck,white,0,-.071,-.088,.188,.362,.185)
 rod(neck,red,0,.078,0,.23,.117)
 for(let i=0;i<9;i++)ball(neck,metal(gold),.224*Math.cos(i*TAU/9),.07,.224*Math.sin(i*TAU/9),.035)
 let head=group(h,0,1.71,-.76)
 ball(head,fur,0,0,0,.207,.217,.278);ball(head,pale,0,-.083,-.201,.166,.142,.23)
 ball(head,0x331823,0,-.043,-.401,.09,.053,.058)
 let legs=[]
 for(let a of [-1,1]){
  ball(head,fur,.21*a,.129,.053,.082,.17,.067).rotation.z=-a*.98
  ball(head,0x140d0c,a*.176,.015,-.119,.038)
  let arr=[[.096*a,.166,0],[.175*a,.38,.14],[.36*a,.54,.307],[.446*a,.72,.43],[.436*a,.86,.48]]
  for(let k=0;k<4;k++){
   line(head,0x906348,arr[k],arr[k+1],.037-k*.006)
   let [x,y,z]=arr[k+1]
   line(head,0xba9163,arr[k+1],[x+a*.017,y+.218,z-.145],.021)
  }
  for(let f of [-1,1]){
    let l=group(h,a*.182,.926,f*.36)
    ball(l,fur,0,-.124,0,.094,.237,.152)
    line(l,pale,[0,-.15,0],[0,-.54,.069],.066)
    line(l,pale,[0,-.54,.069],[0,-.85,0],.052)
    ball(l,boot,0,-.855,-.02,.07,.084,.102)
    legs.push({l,a,f})
  }
 }
 return {head,legs}
}
export function sleighModel(p,santa){
 let brass=metal(0xe2a348)
 const team=[]
 for(let a of [-1,1]){
  let g=group(p,.704*a,0,0)
  line(g,brass,[0,.11,.97],[0,.11,-1.09],.06)
  for(let d of [-.54,.673])line(g,brass,[0,.12,d],[0,.55,d],.066)
  ring(g,brass,0,.345,-1.12,.24,.053).rotation.y=PI/2
  box(g,red,0,.728,0,.143,.566,1.83);box(g,brass,0,1.031,0,.178,.083,1.86)
  for(let k=0;k<7;k++)bulb(g,.079*a,.766,k*.226-.68,gold,.255)
  team.push(reindeer(p,a*.67,-3.51))
  line(p,0x672524,[a*.77,1,-.84],[a*1.14,1.19,-2.62],.019)
  line(p,0x672524,[a*1.14,1.19,-2.62],[a*.90,1.36,-4.04],.019)
 }
 box(p,red,0,.474,0,1.55,.18,1.85);box(p,red,0,.975,.89,1.55,1.1,.153)
 box(p,red,0,.707,-.904,1.56,.55,.17);box(p,brass,0,.996,-.905,1.61,.06,.2)
 box(p,0x784031,0,.644,.48,1.4,.254,.686)
 box(p,cream,0,.766,.49,1.43,.11,.69)
 if(santa){
   for(let s of [-1,1]){glow(p,s*.71,1.08,-.9,gold,.8);star(p,lit(0xffd47a),s*.8,.744,0,.215).rotation.y=s*PI/2}
   let man=person(p,7,false,false,true);man.root.position.set(0,.36,.12);man.root.rotation.y=PI-.66;pose(man,1,0,true,true)
   for(let i=0;i<3;i++)gifts(p,-.5+i*.48,.92,1,.55,[red,gold,green][i])
 }
 return t=>{
  for(let [k,{head,legs}] of team.entries()){
   head.rotation.x=.099*Math.sin(t*2+k)
   for(let {l,a,f} of legs)l.rotation.x=Math.sin(t+k)*a*f*.49
  }
 }
}
export function crowd(scene){
 let src=group()
 function actor(id,x,z,job='stand',extra={}){
  let kid=(id>=32&&id<48&&id%8!==7)||id%8===4||[24,30].includes(id)
  let root=place(src,x,z),model=person(root,id,kid,job==='parade')
  shadow(root,0,0,kid?1.21:1.7,kid?.99:1.39)
  let a={id,name:names[id],x,z,startX:x,startZ:z,yaw:Math.atan2(-x,15-z),h:0,kid,job,root,model,cycle:id*.79,t:0,...extra}
  people.push(a)
  return a
 }
 actor(0,1.18,11.85)
 actor(1,-2.94,10.01)
 actor(2,-4.57,4.48);actor(3,5.89,5.97);actor(4,-6.49,15.4)
 actor(5,3.13,16.9);actor(6,2.95,-6.42);actor(7,-3.49,-3.07)
 for(let i=0;i<12;i++)actor(8+i,0,0,'walk',{lane:[-4.05,-3.31,-1.77,2.74,3.59,4.35][i%6],phase:i*7.471+2})
 for(let i=0;i<6;i++)actor(20+i,0,0,'parade',{delay:i*.93})
 for(let i=0;i<6;i++)actor(26+i,0,0,'round',{phase:TAU*i/6})
 for(let [i,[x,z]] of snowPeople.entries())for(let a of [-1,1])actor(32+2*i+(a+1)/2,x+a*.83,z+.515,'snow',{yaw:-a*2.14})
 for(let i=0;i<4;i++)actor([38,45,40,41][i],slide.x,slide.z,'slide',{phase:i*3.65})
 for(let id=42;id<48;id++)actor(id===45?39:id,0,0,'round',{phase:(id-42)*TAU/6,fast:true})
 for(let i=0;i<16;i++)actor(48+i,0,0,'inside',{room:i})
 const snowballs=snowPeople.map(([x,z],k)=>{
  const b=place(src,x,z+.99)
  const roll=group(b)
  ball(roll,0xe8f2ff,0,0,0,.236)
  for(let i=0;i<5;i++)ball(roll,ice,.106*Math.sin(i*3),.109*Math.cos(i),.105*i/5,.146)
  const hat=place(src,x,z,2.16)
  star(hat,lit(gold),0,.16,0,.177)
  glow(hat,0,.16,.14,gold,.89,1.31)
  return {b,roll,hat}
 })
 const float=place(src,-2,0)
 box(float,red,0,.41,0,1.86,.57,2.68);box(float,0xe7ac44,0,.72,0,1.96,.11,2.74)
 for(let a of [-1,1])for(let b of [-1,1]){
  rod(float,0x472128,a*.91,.321,b*.91,.315,.16).rotation.z=PI/2
  rod(float,gold,a*.91,.321,b*.91,.186,.194).rotation.z=PI/2
  gifts(float,a*.61,.8,b*.9,.578,b<0?green:red)
 }
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const x=s*(.71+j*.16),y=2.68+j*.27,z=.8-j*.29
   line(float,gold,[.71*s,.76,.68],[x,y,z],.009)
   ball(float,metal([green,red,gold][j]),x,y,z,.17,.234,.17)
  }
 }
 for(let a of [-1,1])for(let j=0;j<10;j++)glow(float,a*.992,.69,j*.279-1.25,gold,.32)
 let starBody=star(float,lit(0xffd052),0,2.26,0,1.06);rod(float,gold,0,1.41,0,.095,1.22)
 glow(float,0,2.29,.25,gold,3,.68)
 let cart=place(src,sleigh.x,sleigh.z),animateTeam=sleighModel(cart)
 let draw=batch(scene,src,true)
 let riding=0
 return function animate(t,dt,game){
  let {room,player,chat,ride}=game
  for(let [i,{b,roll,hat}] of snowballs.entries()){
   const [x,z]=snowPeople[i]
   b.visible=!room
   roll.position.x=Math.sin(t*2+i)*.41;roll.position.y=.22;roll.rotation.z=-roll.position.x*4
   hat.visible=!room&&game.stars?.has(i)
   put(hat,x,z,2.16,.5+Math.sin(t*1.46)*.64)
  }
  let parade=wrap(t*.98+4.6,70)
  float.visible=!room&&Math.abs(parade-player.z)<32
  // The carnival follows the western lane of the street.
  let path=k=>{let z=wrap(k,70),x=3.86+Math.exp(-(z*z)/15)*.56;return {z,x:-x}}
  let f=path(parade);put(float,f.x,f.z,0,0);starBody.rotation.y=t*.73
  cart.visible=!room&&(ride==='sleigh'||Math.abs(player.z-sleigh.z)<32)
  if(ride==='sleigh'){
   put(cart,player.x,player.z,game.rideHeight,0);riding+=dt*7.6
  }else{put(cart,sleigh.x,sleigh.z);riding=0}
  animateTeam(riding)
  for(let a of people){
   const {root,id,job,model}=a
   root.visible=room?job==='inside'&&room.id===a.room:job!=='inside'
   if(!root.visible)continue
   let step=0,play=false,sit=false,wave=false
   let close=Math.hypot(player.x-a.x,player.z-a.z)
   const talking=chat?.person===a
   if(!talking)a.t+=dt
   let w=a.t
   if(job==='walk'){
    let s=(w*.975+a.phase)%92,sign=s<46?1:-1
    a.z=sign===1?s-19:73-s;a.x=a.lane+Math.sin(w*.86+id)*.18
    if(Math.abs(a.z)<5)a.x=Math.sign(a.lane)*mix(4.25,Math.abs(a.lane),Math.min(1,Math.abs(a.z)**2/27))
    a.yaw=sign===1?0:PI;step=1
   }else if(job==='round'){
    let u=w*(a.fast?.398:-.235)+a.phase,d=a.fast?3.59:4.32
    a.x=Math.sin(u)*d;a.z=Math.cos(u)*d
    a.yaw=u+(a.fast?PI/2:-PI/2);step=1
   }else if(job==='parade'){
    let b=path(parade+2.3+a.delay)
    if(!talking){a.z=b.z;a.x=b.x+(id%2?.38:-.38)}
    step=1;a.yaw=0
   }else if(job==='slide'){
    const s=(w+a.phase)%14.6
    if(s<3.6){
      let u=(s/3.6)**1.54;a.x=slide.x;a.z=slide.z+u*7.2;a.h=slideHeight(u)-model.scale*.62;sit=true;a.yaw=0
    }else if(s<11.5){
      let u=(s-3.6)/7.9;a.x=slide.x-1.84*Math.min(1,u*10,(1-u)*10);a.z=slide.z+7.2-u*11.65;a.h=0;a.yaw=PI;step=1
    }else{
      let u=(s-11.5)/3.1;a.x=slide.x;a.z=slide.z-4.45+u*4.45;a.h=Math.min(3.19,u*4.9);a.yaw=0;step=1
    }
   }else if(job==='snow')play=true
   else if(job==='inside'){a.x=-1.44;a.z=-1.92}
   if(talking||a.waveUntil>t||(close<4.5&&job==='stand')){
     a.yaw=Math.atan2(player.x-a.x,player.z-a.z);wave=!talking&&((a.waveUntil>t)||Math.cos(t*1.4+id)>.13);play=false
     if(talking)step=0
   }
   if(!talking&&close>5&&!room&&Math.abs(wrap(Math.atan2(a.x-player.x,player.z-a.z)-player.yaw))>1.57){root.visible=false;continue}
   if((game.ride==='sleigh'&&Math.abs(player.x-a.x)<1.4&&Math.abs(player.z-a.z)<5.1)||(game.ride==='slide'&&job==='slide')||(close<.48&&!talking)||close>25&&t>.5){root.visible=false;continue}
   if(room){root.position.set(a.x,0,a.z);root.rotation.set(0,a.yaw,0)}
   else put(root,a.x,a.z,a.h,a.yaw)
   a.cycle+=dt*(step?(a.fast?10:6.71):3.75)
   pose(model,a.cycle,step,wave,sit,play,job==='parade')
   const attentive=talking||wave||close<4.5&&job==='stand'
   const height=a.h+(a.kid?1.67:1.644)*model.scale
   const tilt=attentive?clamp(Math.atan2(height-player.y-1.58,close),-.48,.32):0
   a.tilt=mix(a.tilt||0,tilt,1-Math.exp(-dt*7))
   model.head.rotation.x+=a.tilt
   const phase=(t+id*2.41)%(3.6+id%5*.29)
   for(const eye of model.eyes)eye.scale.y=clamp(Math.abs(phase-.091)*11,.09,1)
  }
  draw()
 }
}
