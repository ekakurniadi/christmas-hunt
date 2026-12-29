import {R,wrap,worldPos,v} from './engine.js'
import {buildings} from './world.js'
import {items} from './quest.js'

// Surface bearing in the same east/north basis as the player's camera.
// Looking across the longitude seam should still show the shorter way around.
export function bearing(p,x,z,indoor=false){
 if(indoor)return {distance:Math.hypot(x-p.x,z-p.z),angle:Math.atan2(x-p.x,p.z-z)}
 const a=p.x/R,b=x/R,d=(p.z-z)/R
 const east=Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(d)
 const north=Math.cos(b)*Math.sin(d)
 const dot=Math.sin(a)*Math.sin(b)+Math.cos(a)*Math.cos(b)*Math.cos(d)
 return {distance:R*Math.atan2(Math.hypot(east,north),dot),angle:Math.atan2(east,north)}
}
export function nearestDecoration(game){
 const {room,player}=game
 const from=room?{x:room.doorX,z:room.doorZ}:player
 let best,shortest=Infinity
 for(const item of items){
  if(item.got)continue
  if(room&&item.room===room.id)return item
  const house=buildings[item.room]
  const length=house?
    bearing(from,house.doorX,house.doorZ).distance+Math.hypot(item.x,3.94-item.z,item.y):
    bearing(from,item.x,item.z).distance
  if(length<shortest){shortest=length;best=item}
 }
 return best
}

export function destination(game,item){
 const {room,player:p,done,opened}=game
 if(!item&&done&&opened)return {name:'Koleksi lengkap',label:'Selamat Natal!'}
 const name=item?.name||(done?'Kado Santa':'Pohon Noël')
 const local=room?.id===item?.room
 const point=(x,z,height,label)=>({name,x,z,height,label})
 if(room){
  // Guide players between the two landings instead of through the ceiling.
  const up=local&&item.floor===1
  const onStairs=p.x>3&&Math.abs(p.z)<3
  const upper=p.y>1.71
  if(onStairs||upper!==up){
   const start=up?3.8:-3.8
   if(onStairs||p.x>3&&p.z*Math.sign(start)>=3)
    return point(4,-start,(up?3.42:0)+.65,up?'Naik ke lantai 2':'Turun ke lantai 1')
   const beside=p.z*Math.sign(start)<3.15
   return point(beside?2.48:4,start,(up?0:3.42)+.65,up?'Tangga ke lantai 2':'Tangga ke lantai 1')
  }
  if(p.x>=3&&p.z<=-3)return point(2.48,-3.8,p.y+.65,'Lewati pagar tangga')
  if(!local)return point(0,4.85,1.75,'Keluar dari '+room.name)
  return point(item.x,item.z,item.y+1.43,'Lantai '+(item.floor+1))
 }
 if(!item)return done?point(0,4,1.1,'Buka kado di alun-alun'):point(0,0,4,'Hias pohon di alun-alun')
 if(!local){
  const b=buildings[item.room]
  return point(b.doorX,b.doorZ,2.1,'Masuk '+b.name)
 }
 return point(item.x,item.z,1.43,item.area)
}

export function makeGuide(game,camera){
 const el=id=>document.getElementById(id)
 const guide=el('wayfinder'),marker=el('beacon'),arrow=el('bearing')
 const name=el('goalName'),meters=el('goalDistance'),action=el('goalAction')
 const update=(element,value)=>{if(element.textContent!==value)element.textContent=value}
 return function drawGuide(){
  const enabled=game.showHint&&!game.chat&&!game.ride&&game.final<0
  if(!enabled){
   guide.hidden=marker.hidden=true
   return
  }
  const target=destination(game,nearestDecoration(game))
  update(name,target.name)
  update(action,target.label)
  guide.hidden=false
  const complete=target.x==null
  arrow.hidden=complete
  if(complete){update(meters,'');marker.hidden=true;return}
  const {x,z,height}=target
  const {distance,angle}=bearing(game.player,x,z,!!game.room)
  update(meters,distance<1?'< 1 m':Math.round(distance)+' m')
  arrow.style.transform='rotate('+wrap(angle-game.player.yaw)+'rad)'
  // A nearby decoration has a pin in the world. For distant destinations
  // and those behind the player, only the compass should be visible.
  if(distance>30||distance<.45){marker.hidden=true;return}
  const loc=game.room?v(x,height,z):worldPos(x,z,height)
  loc.project(camera)
  marker.hidden=loc.z<0||loc.z>1||Math.abs(loc.x)>.94||loc.y<-.96||loc.y>.82
  if(!marker.hidden){
   const px=(loc.x+1)*innerWidth/2,py=(1-loc.y)*innerHeight/2
   marker.style.transform='translate3d('+px+'px,'+py+'px,0)'
  }
 }
}
