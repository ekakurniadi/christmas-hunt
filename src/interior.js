import {T,PI,TAU,group,plane,box,rod,ring,ball,glow,bulb,line,rand,range,pick,tex,paint,metal,lit,shadow,canvasMap,batch,clearBatch} from './engine.js'
import {gold,red,green,pine,gifts,kinds} from './world.js'
export const furniture=[]
const board=0x52271b,pad=0xa41620,cream=0xffe4af
function table(p,x,z,kind,pass=true){
 const t=group(p,x,0,z)
 if(pass)furniture.push({x,z,r:1.14,y:p.position.y})
 shadow(t,0,0,3.14,3.14)
 rod(t,board,0,.84,0,.755,.124)
 rod(t,metal(gold),0,.9,0,.756,.029)
 rod(t,board,0,.43,0,.134,.86);rod(t,board,0,.11,0,.56,.18)
 for(let s of [-1,1]){
  let a=group(t,s*.984,0,0)
  a.rotation.y=-s*PI/2
  for(let x of [-.215,.215])for(let z of [-.21,.21])rod(a,board,x,.258,z,.044,.52)
  box(a,board,0,.475,0,.57,.092,.573)
  box(a,pad,0,.54,0,.57,.084,.573)
  box(a,board,0,.802,-.265,.562,.731,.064)
  box(a,pad,0,.932,-.22,.486,.366,.044)
  if(kind==='books'){
    let book=box(t,pick([green,red]),s*.388,.969,0,.28,.092,.417)
    book.rotation.y=s*.3
    box(t,cream,s*.388,.969,0,.288,.064,.39).rotation.y=s*.3
  }else if(kind==='toys')gifts(t,s*.35,.914,0,.352,s>0?red:green)
  else {
   rod(t,cream,s*.43,.929,.14,.192,.024)
   rod(t,red,s*.43,1.02,.14,.096,.184)
   rod(t,0x512015,s*.43,1.117,.14,.084,.009)
   ring(t,red,s*.54,1.032,.14,.054,.016)
   ball(t,0xc5793d,s*.335,.971,-.257,.134,.045,.082)
  }
 }
 rod(t,cream,0,1.079,0,.063,.369)
 ball(t,lit(gold),0,1.319,0,.03,.075,.03);glow(t,0,1.32,0,gold,.795,1)
}
function sofa(p,x,z,c){
 let t=group(p,x,0,z);t.rotation.y=PI/2
 furniture.push({x,z,r:.975,y:p.position.y})
 shadow(t,0,0,3.56,1.559)
 box(t,board,0,.314,0,2.4,.48,.93)
 for(let i of [-1,0,1]){box(t,c,i*.785,.58,0,.776,.169,.943);box(t,c,i*.785,.911,-.34,.776,.579,.235).rotation.x=-.159}
 for(let i of [-1.2,1.2])box(t,c,i,.615,0,.257,.467,1)
}
function carpet(p,x,z,d){
 const cloth=paint('carpet',{map:tex.knit,color:0xaa3b35},true)
 let a=plane(p,cloth,x,.009,z,d,d*.86);a.rotation.x=-PI/2
}
export function enterRoom(root,b){
 clearBatch(root);furniture.length=0
 const type=kinds[b.key][2]
 let scene=group(),H=3.42
 for(let j=0;j<2;j++){
   let p=group(scene,0,j*H,0),deco=j?(type==='fire'?'books':'fire'):type
   plane(p,deco,0,H/2,-5.01,10.04,H)
   for(let s of [-1,1]){
    for(let i=0;i<3;i++){
     let f=plane(p,i===1?'window':'panel',5*s,H/2,-3.334+i*3.334,3.34,H)
     f.rotation.y=-s*PI/2
     let front=plane(p,i===1&&!j?'door':i===1?'panel':'window',-3.334+i*3.334,H/2,5,3.34,H)
     front.rotation.y=PI
    }
    for(let k=0;k<6;k++)box(p,board,s*4.95,H/2,k*2-5,.161,H,.16)
   }
   // Individual wood panels leave an actual opening over the staircase.
   for(let k=0;k<5;k++)for(let i=0;i<5;i++){
    if(j&&i===4&&k>=1&&k<=3)continue
    let x=-4+i*2,z=-4+k*2
    plane(p,'plank',x,0,z,2.01,2.01).rotation.x=-PI/2
    box(p,board,x,-.093,z,2,.18,2)
   }
   box(p,board,0,H-.074,-4.87,10,.121,.22)
   for(let x of [-3.4,0,2.15]){
    line(p,board,[x,H,0],[x,2.984,0],.022)
    rod(p,metal(gold),x,2.937,0,.16,.102)
    ball(p,lit(cream),x,2.763,0,.238,.191,.238)
    glow(p,x,2.72,.19,0xffb137,1.86,.66)
   }
   for(let k=0;k<=46;k++)bulb(p,k*.211-4.87,3.08-.181*Math.sin(k*.336),-4.822,k%3?gold:cream,.43)
   carpet(p,-.426,.15,4.83)
   const cx=b.id%2?-3.97:-3.51,cz=j?3.85:-3.71
   const tree=group(p,cx,0,cz)
   pine(tree,2.89,true);furniture.push({x:cx,z:cz,r:.72,y:j*H})
   for(let k=0;k<4;k++)gifts(tree,Math.cos(k)*.698,0,Math.sin(k)*.693,.42,k%2?red:green)
   if(j||type==='fire'){
     sofa(p,-3.89,.65,b.id%2?green:red);table(p,-1.352,.771,'books')
   }else{
     table(p,-2.73,1.045,type)
     if(type==='bake')table(p,1.23,-2.71,type)
     if(type==='books'||type==='toys'){
      for(let i=0;i<2;i++){
       let row=group(p,-3.83,0,-1.57+i*3.98);row.rotation.y=PI/2
       box(row,board,0,1.035,0,2,2.07,.438)
       plane(row,type,0,1.035,.222,1.966,2.06)
      }
     }
   }
   if(type==='bake'&&!j){
     box(p,board,-2.91,.53,-3.69,3.5,1.066,.8)
     plane(p,'plank',-2.91,.53,-3.275,3.466,1.05)
     box(p,0x703723,-2.91,1.086,-3.69,3.64,.11,.919)
     furniture.push({x:-2.91,z:-3.69,w:1.85,d:.56,y:0})
     for(let k=0;k<6;k++)ball(p,0xe29350,-4.28+.552*k,1.24,-3.59,.238,.113,.145)
   }
 }
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)plane(scene,'plank',i*2-4,6.85,j*2-4,2.01,2.01).rotation.x=PI/2
 for(let i=0;i<20;i++){
   let y=(i+1)*H/20,z=2.85-i*.3
   box(scene,0x69321e,4,y/2,z,2,y,.3)
   box(scene,0xa45736,4,y-.034,z,2.02,.071,.325)
   if(i%2===0){
     rod(scene,board,3.057,y+.456,z,.049,.942)
     bulb(scene,3.013,y+.886,z,gold,.273)
     rod(scene,board,3.057,H+.443,z,.043,.884)
   }
 }
 line(scene,0xa15f2a,[3.057,1.03,3],[3.057,4.39,-3],.067)
 box(scene,board,3.046,H+.936,0,.125,.122,6)
 box(scene,board,4,H+.936,3,2,.117,.117)
 for(let i=0;i<=4;i++)rod(scene,board,3+i*.5,H+.467,3,.056,.939)
 batch(root,scene)
}
export function upstairs(x,z,prev){
 if(x>3&&z<3&&z>-3)return (3-z)*3.42/6
 return prev>=1.71?3.42:0
}
export function walkRoom(p,x,z){
 if(Math.abs(x)>4.74||Math.abs(z)>4.74)return false
 if((p.x-3)*(x-3)<=0&&Math.abs(z)<3.04)return false
 if(x>=3&&p.y>1.71&&z>=-3&&p.z>=-3&&p.z<=3&&z>3)return false
 if(x>=3&&p.y>3&&z<3&&p.z>=3)return false
 if(x>=3&&p.y<.34&&p.z<=-3&&z>-3)return false
 if(p.x>3&&p.z>-3&&z<=-3&&p.y<.36)return false
 return !furniture.some(f=>Math.abs(f.y-p.y)<1.5&&(f.r?Math.hypot(x-f.x,z-f.z)<f.r:Math.abs(x-f.x)<f.w&&Math.abs(z-f.z)<f.d))
}
