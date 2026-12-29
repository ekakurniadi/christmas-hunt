import {items,quest,amount} from "./quest.js"
import {opening,stories,hintText} from "./dialogue.js"
import {levels,start,say,stopVoice,quiet,mixAudio,finishMusic,finaleSong,onAudioChange,audioState,toggleSound} from "./audio.js"
import {T,TAU,PI,R,loop,v,wrap,clamp,mix,orient,worldPos,group,addSun,lightUniforms,spatialFilter,loadArt} from './engine.js'
import {outdoors,blocks,buildings,sleigh,slide,slideHeight,trails,snowPeople} from './world.js'
import {crowd,people} from './people.js'
import {sky} from './sky.js'
import {enterRoom,upstairs,walkRoom} from './interior.js'
import {makeGuide,nearestDecoration} from './guidance.js'
import {openTab,nickname,defaultName} from './session.js'
const title=document.title
const $=id=>document.getElementById(id),canvas=$('world')
const player={x:0,z:15.3,y:0,yaw:0,pitch:.115}
let yaw=0,pitch=.115,velX=0,velZ=0,jump=0,vy=0,bob=0,t=0,last=0,paused=false
const game={player,name:'',showHint:false,room:null,chat:null,ride:null,rideHeight:0}
let renderer,camera,scene,out,indoor,roomGeo,skyDraw,animatePeople,sun
let cull,updateQuest,drawGuide,snow=true,quality=1
function resize(){
 const w=innerWidth,h=innerHeight,ratio=w/h
 camera.aspect=ratio;camera.fov=ratio<.8?86:ratio>2?60:64
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio*quality,Math.sqrt(2250000/(w*h))*quality,2))
 renderer.setSize(w,h,false)
 lightUniforms.pixels.value=canvas.height/(2*Math.tan(PI/360*camera.fov))
 if(paused)renderer.render(scene,camera)
}
async function begin(){
 const ready=openTab(saveError)
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 scene=new T.Scene();scene.background=new T.Color(0x20355c);scene.fog=new T.FogExp2(0x5072a5,.0145)
 camera=new T.PerspectiveCamera(64,1,.045,120);resize()
 addEventListener('resize',resize)
 await loadArt(v=>document.querySelector('progress').value=v*82)
 out=group(scene);indoor=group(scene);roomGeo=group(indoor);addSun(indoor,true)
 sun=addSun(out);skyDraw=sky(out)
 outdoors(out);cull=spatialFilter(out)
 animatePeople=crowd(scene);updateQuest=quest(scene);drawGuide=makeGuide(game,camera)
 tab=await ready
 setup()
 if(tab.saved)join(tab.saved.name,tab.saved)
 else welcome()
 document.querySelector('progress').value=95
 frame(0)
 requestAnimationFrame(()=>{document.querySelector('progress').value=100;$('load').style.opacity=0;setTimeout(()=>$('load').hidden=true,490)})
}
function frame(time){
 const dt=Math.min(.08,(time-last)/1000)
 last=time
 if(!paused){
  t+=dt
  tick(dt)
  if(game.name&&t>=nextSave){saveGame();nextSave=t+2}
  const room=game.room
  out.visible=!room;indoor.visible=!!room;scene.fog.density=room?.006:.0145
  const origin=room?v(player.x,0,player.z):worldPos(player.x,player.z)
  const q=room?new T.Quaternion():orient(player.x,player.z)
  camera.position.set(0,1.58+player.y+jump+.026*Math.sin(bob)+game.rideHeight,0).applyQuaternion(q).add(origin)
  camera.quaternion.copy(q).multiply(new T.Quaternion().setFromEuler(new T.Euler(player.pitch,-player.yaw,0,'YXZ')))
  if(!room){sun.quaternion.copy(q);skyDraw(camera,q,origin,t,player.x,player.z,lightUniforms.pixels.value,snow)}
  lightUniforms.time.value=t
  animatePeople(t,dt,game)
  updateQuest(t,game)
  drawActions()
  for(const sector of out.sectors)sector.visible=Math.abs(wrap(player.z-sector.longitude,loop))<62||Math.abs(player.x)>80
  if(!room)cull(camera)
  renderer.render(scene,camera)
  drawGuide()
 }
 requestAnimationFrame(frame)
}
game.final=-1
game.done=false;game.stars=new Set()
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
const keys=new Set(),stick=$('stick'),knob=$('knob')
let touch=null,look=null,mx=0,mz=0,sensitivity=1,actions=[],actionKey='',transit=false,rideTime=0,toastTimer,aimed=false
let slideLook=false
const dist=(x,z)=>Math.hypot(player.x-x,wrap(player.z-z,loop))
const angleTo=(x,z)=>Math.atan2(x-player.x,wrap(player.z-z,loop))
const smooth=(n,f)=>1-Math.exp(-n*f)
let tab,nextSave=0,hintTimer,saveFailed=false
const personal=text=>text.replaceAll('{name}',()=>game.name)
function saveError(){
 if(saveFailed)return
 saveFailed=true
 badge('Progres belum bisa disimpan. Biarkan halaman ini tetap terbuka.','pin',7500)
 if($('saveInfo'))$('saveInfo').textContent='Progres belum bisa disimpan di tab ini.'
}
function saveGame(){
 if(!game.name||game.ride||game.final>=0)return
 const {x,z,y,yaw,pitch}=player
 return tab.write({
   name:game.name,showHint:game.showHint,items:items.filter(b=>b.got).map(b=>b.id),stars:[...game.stars],
   done:game.done,opened:!!game.opened,room:game.room?.id??null,
   pose:[x,z,y,yaw,pitch].map(n=>Number(n.toFixed(5)))
 })
}
function welcome(){
 setHint(false)
 $('welcome').hidden=false
 $('hud').hidden=true
 $('nickname').value=''
 $('join').onclick=()=>join($('nickname').value)
 $('skip').onclick=()=>join(defaultName)
 $('nickname').onkeydown=e=>{
  if(!e.isComposing&&e.key==='Enter'){
    e.stopPropagation();e.preventDefault();join($('nickname').value)
  }
 }
}
function join(input,saved){
 if(game.name)return
 game.name=nickname(input)
 document.title=title+' · '+game.name
 if(saved){
  for(const it of items)it.got=saved.items.includes(it.id)
  game.stars=new Set(saved.stars.filter(n=>Number.isInteger(n)&&n>=0&&n<snowPeople.length))
  game.done=!!saved.done&&amount()===items.length
  game.opened=game.done&&!!saved.opened
  const room=Number.isInteger(saved.room)?buildings[saved.room]:null
  if(Array.isArray(saved.pose)&&saved.pose.length===5&&saved.pose.every(Number.isFinite)){
    const [x,z,y,facing,tilt]=saved.pose
    if(room){
      game.room=room;enterRoom(roomGeo,room)
      $('location').textContent=room.name
      jumpTo(0,3.94,0,-.017)
      if(walkRoom({x,z,y},x,z)){
       jumpTo(x,z,wrap(facing),clamp(tilt,-1.49,1.49));player.y=upstairs(x,z,y)
      }
    }else if(Math.abs(x)<=R*PI/2&&Math.abs(z)<=loop/2){
      jumpTo(x,z,wrap(facing),clamp(tilt,-1.49,1.49))
    }
  }
 }
 setHint(saved?.showHint===true)
 $('nickname').blur()
 $('welcome').hidden=true
 $('hud').hidden=false
 $('sum').textContent=amount()
 $('hint').innerHTML=icon('look')+'Geser layar untuk melihat sekitar'
 $('hint').style.opacity=saved?0:1
 clearTimeout(hintTimer)
 hintTimer=setTimeout(()=>{if(!$('hint').dataset.audio)$('hint').style.opacity=0},11500)
 if(!saved)canvas.focus({preventScroll:true})
 start()
 showSound()
 drawActions()
 badge(saved?'Selamat datang kembali, {name}! · '+amount()+' / 20':'Selamat datang, {name}!','flake')
 saveGame()
}
async function quitGame(){
 if(!game.name)return
 resetInputs()
 game.name=''
 tab.saved=null
 $('overlay').hidden=true
 await tab.write(null)
 stopVoice()
 quiet(true)
 if(selectedSong){finaleSong(null);selectedSong=''}
 for(const it of items)it.got=false
 game.stars.clear()
 Object.assign(game,{chat:null,ride:null,rideHeight:0,room:null,done:false,opened:false,final:-1})
 for(const a of people)a.waveUntil=0
 $('talk').hidden=true;$('rides').hidden=true
 $('play').hidden=false;$('location').textContent=title;$('sum').textContent='0'
 $('toast').classList.remove('show');$('words').textContent=''
 $('panel').replaceChildren();$('responses').replaceChildren()
 $('targets').replaceChildren();actions=[];actionKey='';aimed=false
 document.title=title
 jumpTo(0,15.3,0,.115)
 paused=false
 welcome()
}
function badge(text,symbol='sparkle',duration=3400){
 $('toast').innerHTML=icon(symbol);$('toast').append(personal(text));$('toast').classList.add('show')
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),duration)
}
function resetStick(){
 touch=null;mx=mz=0;knob.style.transform='none'
}
function resetInputs(){
 keys.clear();look=null;resetStick();velX=velZ=jump=vy=0
}
function showSound(){
 const status=audioState(),button=$('sound')
 const on=status==='playing'||status==='loading'
 const label=on?'Matikan suara':status==='retry'?'Coba lagi memutar musik':'Aktifkan suara'
 if(button.dataset.state===status)return
 button.dataset.state=status
 button.innerHTML=icon(on?'music':'mute')
 button.setAttribute('aria-pressed',String(on))
 button.setAttribute('aria-label',label);button.title=label
 if(status==='suspended'||status==='retry'){
  $('hint').innerHTML=icon('music')+(status==='retry'?'Ketuk ikon suara untuk mencoba lagi':'Ketuk layar untuk menyalakan musik')
  $('hint').dataset.audio='true'
  $('hint').style.opacity=1
 }else if($('hint').dataset.audio){
  delete $('hint').dataset.audio
  $('hint').style.opacity=0
 }
}
function wake(){
 if(game.name&&!levels.mute&&audioState()!=='playing')start()
}
function engage(){wake();$('hint').style.opacity=0}
function active(){return !!game.name&&!paused&&!transit&&!game.chat&&!game.ride&&game.final<0}
function tryJump(){if(active()&&!jump){vy=4.25;jump=.001}}
function pickAction(i=0){
 if(!active())return
 const choice=actions[i];if(choice){engage();choice.fun()}
}
function wave(){
 let friends=people.filter(p=>p.root.visible&&dist(p.x,p.z)<6.7&&Math.abs(wrap(angleTo(p.x,p.z)-player.yaw))<1.54)
 if(!friends.length)return badge('Dekati warga dan lambaikan tangan, {name}.','hand')
 friends.forEach(p=>p.waveUntil=t+3.3)
 badge(friends.length>1?friends[0].name+' dan teman-teman membalas lambaianmu!':friends[0].name+' melambai kembali!','hand')
}
// Positive yaw turns the camera right. Positive pitch looks up.
function aim(e){
 if(e.pointerId!==look?.id)return
 const dx=e.clientX-look.x,dy=e.clientY-look.y
 if(!look.moved&&Math.hypot(dx,dy)<look.threshold)return
 if(!look.moved){
   yaw=player.yaw;pitch=player.pitch
   look.moved=true
   if(game.ride==='slide')slideLook=true
 }
 const gain=sensitivity*look.speed
 yaw+=dx*gain
 pitch=clamp(pitch-dy*gain*.82,-1.49,1.49)
 player.yaw=yaw
 player.pitch=pitch
 look.x=e.clientX;look.y=e.clientY
}
function setup(){
 onAudioChange(showSound)
 // Touch activation can arrive on release, after the first pointerdown.
 for(const event of ['pointerdown','pointerup','touchend','click']){
  document.addEventListener(event,e=>{
   if(!$('sound').contains(e.target))wake()
  },{capture:true,passive:true})
 }
 document.addEventListener('contextmenu',e=>{if(game.name)e.preventDefault()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame();resetInputs();if(game.name)quiet(document.hidden)})
 window.addEventListener('pageshow',wake)
 window.addEventListener('pagehide',saveGame)
 window.addEventListener('blur',resetInputs)
 // A browser may skip the native click if another finger is on the stick.
 // Accept releases on the same button and suppress the duplicate click.
 $('hud').addEventListener('touchend',e=>{
   const button=e.target.closest('button')
   if(!button||!e.cancelable)return
   e.preventDefault()
   for(const point of e.changedTouches){
     if(button.contains(document.elementFromPoint(point.clientX,point.clientY))){
       button.click()
       break
     }
   }
 },{passive:false})
 stick.onpointerdown=e=>{
   if(touch!=null||!active())return
   engage();touch=e.pointerId;stick.setPointerCapture(touch);stick.onpointermove(e)
 }
 stick.onpointermove=e=>{
   if(touch!==e.pointerId)return
   const rect=stick.getBoundingClientRect(),r=rect.width*.268
   const x=e.clientX-rect.left-rect.width/2,z=e.clientY-rect.top-rect.height/2
   const length=Math.hypot(x,z),gain=clamp((length-5)/(r-5),0,1)/Math.max(1,length)
   mx=x*gain;mz=z*gain;knob.style.transform='translate('+mx*r+'px,'+mz*r+'px)'
 }
 stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{if(touch===e.pointerId)resetStick()}
 canvas.onpointerdown=e=>{
   if(!game.name||look||paused||transit||game.final>=0||game.chat)return
   engage()
   const mouse=e.pointerType==='mouse'
   look={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false,threshold:mouse?1:3,
     speed:mouse?.0038:3.6/clamp(Math.min(innerWidth,innerHeight),520,900)}
   canvas.setPointerCapture(look.id)
 }
 canvas.onpointermove=aim
 canvas.onpointerup=e=>{
  if(e.pointerId!==look?.id)return
  aim(e)
  const tap=!look.moved
  look=null
  if(!tap||!active())return
  let hit=actions.findIndex(a=>a.obj&&tapNear(a.obj,e))
  if(hit>=0)pickAction(hit)
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(e.pointerId===look?.id)look=null}
 document.addEventListener('keydown',e=>{
   if(!game.name||e.ctrlKey||e.metaKey||e.altKey)return
   if(e.target!==$('sound'))wake()
   const k=e.code
   if(k==='Escape'){
    if(paused)closePanel()
    else if(game.chat)endChat()
    else if(game.ride)endRide()
    else if(active())settings()
    return
   }
   if(paused||!active())return
   if(['Space','KeyE','KeyM','KeyF','KeyQ','KeyI','KeyH'].includes(k)&&e.repeat)return
   if(k==='Space'&&document.activeElement?.tagName==='BUTTON')return
   if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault()
   if(k==='KeyE')pickAction()
   if(k==='KeyQ')pickAction(1)
   if(k==='KeyI')collection()
   if(k==='KeyH')toggleHint()
   if(k==='KeyM')atlas()
   if(k==='KeyF')wave()
   if(k==='Space')tryJump()
   if(k==='KeyR')pitch=0
   keys.add(k);engage()
 })
 document.addEventListener('keyup',e=>keys.delete(e.code))
 $('jumpBtn').onclick=()=>{engage();tryJump()}
 $('waveBtn').onclick=()=>{engage();wave()}
 $('leave').onclick=endRide
 $('showHint').onclick=toggleHint
 $('sound').onclick=()=>{
   toggleSound()
   showSound()
   if(levels.mute)badge('Suara dimatikan','mute',1500)
   else if(audioState()!=='suspended')badge('Suara dinyalakan','music',1500)
 }
 $('count').onclick=collection;$('atlas').onclick=atlas;$('menu').onclick=settings
 $('closePanel').onclick=closePanel;$('overlay').onclick=e=>{if(e.target===$('overlay'))closePanel()}
}
function tapNear(obj,e){
 let vec=game.room?v(obj.x,(obj.y||0)+1,obj.z):worldPos(obj.x,obj.z,(obj.h||0)+1.1)
 vec.project(camera)
 return Math.abs((vec.x+1)*innerWidth/2-e.clientX)<Math.max(39,innerHeight*.095)&&Math.abs((1-vec.y)*innerHeight/2-e.clientY)<innerHeight*.24
}
function move(x,z){
 if(game.room){
   if(!walkRoom(player,x,z))return
   player.y=upstairs(x,z,player.y)
 }else{
   const pole=R*PI/2
   if(Math.abs(x)>pole){
     x=Math.sign(x)*(R*PI-Math.abs(x));z+=loop/2;yaw+=PI;player.yaw+=PI
   }
   z=wrap(z,loop)
   for(let b of blocks){
    let dx=x-b.x,dz=wrap(z-b.z,loop)
    if(b.r?dx*dx+dz*dz<b.r*b.r:Math.abs(dx)<b.w&&Math.abs(dz)<b.d)return
   }
   if(Math.abs(x-sleigh.x)<.96&&Math.abs(z-sleigh.z)<1.13)return
 }
 player.x=x;player.z=z
}
function step(dt){
 let dx=mx+Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
 let dz=mz+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))
 yaw+=dt*1.91*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))
 pitch=clamp(pitch+dt*1.3*(Number(keys.has('PageUp'))-Number(keys.has('PageDown'))),-1.49,1.49)
 let norm=Math.hypot(dx,dz),speed=(game.room?2.78:keys.has('ShiftLeft')||Math.hypot(player.x,player.z)>48?6.45:3.64)/Math.max(1,norm)
 let s=Math.sin(player.yaw),c=Math.cos(player.yaw)
 velX=mix(velX,(c*dx-s*dz)*speed,smooth(dt,norm?12:20))
 velZ=mix(velZ,(s*dx+c*dz)*speed,smooth(dt,norm?12:20))
 let n=Math.max(1,Math.ceil(dt*speed/.102))
 for(let j=0;j<n;j++){
   if(Math.abs(velX)>.01)move(player.x+velX*dt/n,player.z)
   if(Math.abs(velZ)>.01)move(player.x,player.z+velZ*dt/n/(game.room?1:Math.max(.073,Math.cos(player.x/R))))
 }
 if(jump>0){vy-=10.4*dt;jump=Math.max(0,jump+vy*dt)}
 bob+=dt*Math.hypot(velX,velZ)*3.1
}
function tick(dt){
 if(game.final>=0)finale(dt)
 else if(game.ride)riding(dt)
 else if(active())step(dt)
 else if(game.chat){
   let a=game.chat.person
   yaw=angleTo(a.x,a.z)
   pitch=clamp(Math.atan2(a.h+(a.kid?1.67:1.64)*a.model.scale-1.58,Math.max(.6,dist(a.x,a.z)))-.165,-.67,.38)
 }
 player.yaw+=wrap(yaw-player.yaw)*smooth(dt,21)
 player.pitch=mix(player.pitch,pitch,smooth(dt,19))
 if(Math.abs(yaw)>TAU*100){yaw=wrap(yaw);player.yaw=wrap(player.yaw)}
 mixAudio(game,Math.hypot(velX,velZ))
}
function jumpTo(x,z,facing=0,tilt=.05){
 resetInputs()
 Object.assign(player,{x,z,y:0,pitch:tilt,yaw:facing})
 yaw=facing;pitch=tilt
}
function transition(fn){
 if(transit)return
 transit=true;resetInputs();$('toast').classList.remove('show');$('veil').style.opacity=1
 setTimeout(()=>{
  fn()
  saveGame()
  requestAnimationFrame(()=>{$('veil').style.opacity=0;transit=false})
 },258)
}
function goRoom(b){
 transition(()=>{
  game.room=b;enterRoom(roomGeo,b)
  jumpTo(0,3.94,0,-.017);$('location').textContent=b.name
  badge('Tangga di kanan menuju lantai dua','jump')
 })
}
function leaveRoom(){
 let b=game.room
 transition(()=>{
  game.room=null;$('location').textContent=title
  jumpTo(b.doorX-b.sign*1.29,b.doorZ,-b.sign*PI/2,0)
 })
}
async function collect(item){
 if(item.got)return
 item.got=true
 const saved=await saveGame()
 if(!item.got)return
 $('sum').textContent=amount()
 if(!saved)return
 badge(amount()===20?'Koleksi lengkap! Ayo hias pohon besar.':item.name+' ditemukan · '+amount()+' / 20',item.icon,3600)
}
function drawActions(){
 if(!active())return
 const room=game.room,choices=[]
 if(!room){
  const near=trails.find(a=>Math.abs(player.z-a.z)<22)
  const name=near?.name||title
  if($('location').textContent!==name)$('location').textContent=name
 }
 function option(label,code,fun,order=0,obj=null){choices.push({label,code,fun,order,obj})}
 if(room){
   if(player.y<1&&dist(0,5)<2.32)option('Keluar','enter',leaveRoom,65)
 }else{
   for(let b of buildings)if(dist(b.doorX,b.doorZ)<2.94)option('Masuk '+b.name,'enter',()=>goRoom(b),75)
   for(let i=0;i<snowPeople.length;i++){
    if(!game.stars.has(i)&&dist(...snowPeople[i])<2.12)option('Bantu menghias','sparkle',()=>{
     game.stars.add(i);saveGame()
     badge('Bintang untuk boneka salju! Anak-anak bersorak. '+game.stars.size+' / 3','sparkle')
     for(let a of people)if(a.job==='snow'&&dist(a.x,a.z)<3.3)a.waveUntil=t+3.4
    },67)
   }
   if(dist(0,0)<5.75&&amount()===20)option(game.done?'Ulangi Natal':'Hias pohon','sparkle',startFinale,110)
   if(dist(sleigh.x,sleigh.z)<3.66||dist(sleigh.x,sleigh.z-3.4)<2.3)option('Naik kereta','sparkle',()=>ride('sleigh'),79)
   if(player.x>slide.x-1.4&&Math.abs(player.x-slide.x)<3.96&&Math.abs(player.z-slide.z-1.55)<7.61)option('Main perosotan','sparkle',()=>ride('slide'),79)
   if(game.done&&Math.abs(player.x)<6.5&&Math.abs(player.z-4)<2.4&&!game.opened)option('Buka kado','bag',()=>{game.opened=true;saveGame();badge('Untuk {name}, syal bintang rajutan seluruh warga. Selamat Natal!','bag',6000)},115)
 }
 for(let b of items)if(!b.got&&b.room===room?.id&&dist(b.x,b.z)<2.35&&Math.abs(player.y-b.y)<1.25)option('Ambil '+b.name,b.icon,()=>collect(b),100,b)
 let close,rank=99
 for(let a of people){
  if(!a.root.visible||a.h>player.y+1.78||player.y>a.h+1.42)continue
  const d=dist(a.x,a.z),angle=Math.abs(wrap(angleTo(a.x,a.z)-player.yaw)),score=d*.54+angle*3-(a===aimed?.32:0)
  if(d<3.98&&angle<(d<1.45?1.8:1.07)&&score<rank){close=a;rank=score}
 }
 aimed=close
 if(close)option('Sapa '+close.name,'hand',()=>talk(close),60,close)
 choices.sort((a,b)=>b.order-a.order)
 actions=choices.slice(0,2)
 if(close&&choices.length>2)actions[1]=choices.find(c=>c.obj===close)
 let key=actions.map(c=>c.label).join()
 if(key!==actionKey){
  actionKey=key
  $('targets').replaceChildren(...actions.map((c,i)=>{
   let b=document.createElement('button');b.innerHTML=icon(c.code)+c.label;b.className='target';b.title=c.label+(i?' (Q)':' (E)')
   b.onclick=()=>{if(active()){engage();c.fun()}}
   return b
  }))
 }
}
function talk(person){
 resetInputs()
 game.chat={person};$('talk').hidden=false;$('play').hidden=true
 let id=person.id,g=id%8,k=Math.floor(id/8),tale=stories[g]
 function reply(text,answers=[],clip=null){
   stopVoice()
   $('who').textContent=person.name;$('words').textContent=personal(text)
   $('repeat').hidden=clip==null
   if(clip!=null){const speak=()=>say(person,clip);speak();$('repeat').onclick=speak}
   $('responses').replaceChildren(...[...answers,['Pamit',endChat]].map(([text,fun])=>{
    let btn=document.createElement('button');btn.textContent=text;btn.onclick=fun;return btn
   }))
 }
 function ask(){
   const b=nearest()
   reply(hintText(b),[[b?'Lihat koleksi':'Ke pohon',()=>{endChat();if(b)collection();else travel(0,10)}],['Ngobrol lagi',story]])
 }
 const secret=['Tanya petunjuk',ask]
 function story(){
   reply(opening[g][8],[[tale[0],()=>reply(tale[1],[[tale[2],()=>reply(tale[3],[secret,['Ceritakan harapanmu',wish]])],secret])],secret],8)
 }
 function wish(){
  reply(['Aku ingin ada yang menyapamu lebih dulu besok pagi, seperti kamu sering menyapaku.','Semoga di tahun depan kita bisa lebih sering duduk berdua tanpa buru-buru.','Aku berharap kamu menemukan satu hal kecil yang membuatmu tersenyum tiap hari.','Ingin sekali melihat semua jendela desa menyala bersamaan.','Aku mau bikin boneka salju setinggi rumah! Nanti kamu yang pasang hidungnya, ya?','Semoga perjalanan mana pun selalu membawamu pulang ke sini.','Aku ingin membuat pesta tempat orang yang paling pendiam pun merasa disambut.','Kuharap kamu tahu betapa berharganya dirimu bagi kami, {name}.'][k],[secret])
 }
 function cookie(){
  reply((person.kid?'Wah, kue jahe! Boleh kusimpan separuh untuk temanku?':'Terima kasih, {name}. Aroma kayu manis ini mengingatkanku pada dapur rumah.')+' '+['Kamu masih ingat kesukaanku!','Aku akan berbagi dengan anak-anak.','Bagaimana kalau kita makan berdua?','Kuharap kamu juga menyisakan satu untukmu.'][id%4],[['Tentu, ceritakan sesuatu',story],secret])
 }
 reply(opening[g][k],[['Ngobrol',story],secret,['Beri kue',cookie]],k)
}
function endChat(){
 if(!game.chat)return
 game.chat.person.waveUntil=t+1.9
 game.chat=null;$('talk').hidden=true;$('play').hidden=false;stopVoice();pitch=.025
}
function nearest(){return nearestDecoration(game)}
function setHint(on){
 game.showHint=on
 $('showHint').setAttribute('aria-checked',String(on))
 $('hud').classList.toggle('guiding',on)
 drawGuide()
}
function toggleHint(){
 engage()
 setHint(!game.showHint)
 saveGame()
}
function ride(kind){
 saveGame()
 transition(()=>{
   game.ride=kind;rideTime=0;slideLook=false;$('play').hidden=true;$('rides').hidden=false
   if(kind==='sleigh'){
    jumpTo(sleigh.x,sleigh.z,0,-.104);badge('Kereta Rusa · Putaran keliling planet','sparkle')
   }else jumpTo(slide.x,slide.z,PI,-.43)
 })
}
function riding(dt){
 rideTime+=dt
 if(game.ride==='sleigh'){
   const d=Math.min(1,rideTime/48)
   const f=d*d*(3-2*d)
   player.z=wrap(sleigh.z-f*loop,loop)
   player.x=sleigh.x-1.05*Math.min(1,d*23,(1-d)*23)
   game.rideHeight=1.02*Math.sin(PI*d)+.74*Math.sin(5*PI*d)**2+7*Math.max(0,1-Math.abs(player.z+165)/42)**2
   if(d>=1)endRide()
 }else{
   let f=Math.min(1,rideTime/3.49)**1.51
   player.z=slide.z+f*7.2
   player.y=slideHeight(f)-.49
   if(!slideLook)pitch=-.25-.34*Math.sin(f*PI)
   if(f>=1)endRide()
 }
}
function endRide(){
 if(!game.ride||transit)return
 const isSleigh=game.ride==='sleigh'
 transition(()=>{
   if(isSleigh)jumpTo(3.4,player.z,0,.02)
   else jumpTo(slide.x+1.65,slide.z+7.47,PI/2,.01)
   game.ride=null;game.rideHeight=0
   $('rides').hidden=true;$('play').hidden=false
 })
}
function startFinale(){
 saveGame()
 transition(()=>{
   game.done=false;game.final=0;game.opened=false
   $('hud').hidden=true;$('finale').hidden=false
   jumpTo(0,15.3,0,.163);finishMusic()
   $('finale').innerHTML='<h2>Keajaiban Malam Natal</h2><span>20 hiasanmu berkilau di pohon Noël</span>'
 })
}
function finale(dt){
 const a=game.final
 game.final+=dt
 let pass=game.final
 player.z=15.3+.83*Math.sin(pass*.174)
 pitch=.156+.265*Math.sin(clamp((pass-6.5)/10,0,1)*PI)
 if(pass>6.2&&a<=6.2)$('finale').innerHTML=''
 if(pass>=8.7&&a<8.7){
  $('finale').innerHTML='<span></span>'
  $('finale').firstChild.textContent=personal('Santa datang! Lihat ke atas, {name}!')
  say({id:7},0)
 }
 if(pass>=14.52&&a<14.52){
  $('finale').innerHTML='<h2></h2><span>Ada kado untukmu di dekat pohon.</span>'
  $('finale').firstChild.textContent=personal('Selamat Natal, {name}!')
 }
 if(pass>19.56){
  game.final=-1;game.done=true;$('hud').hidden=false;$('finale').hidden=true
  pitch=.09;stopVoice();saveGame()
 }
}
function panel(title,html){
 if(game.final>=0||transit)return
 saveGame()
 engage();paused=true;resetInputs()
 $('panelTitle').textContent=title;$('panel').innerHTML=html;$('panel').scrollTop=0
 $('overlay').hidden=false;$('closePanel').focus()
}
function closePanel(){
 $('overlay').hidden=true;paused=false;canvas.focus()
}
function travel(x,z,facing=0,tilt=.03){
 closePanel();endChat()
 transition(()=>{
   game.ride=null;game.rideHeight=0;$('rides').hidden=true;$('play').hidden=false
   game.room=null;$('location').textContent=title
   jumpTo(x,z,facing,tilt)
 })
}
const shortcuts=[
 ['Pohon Noël','Pusat desa',0,10,0,.18],['Kereta rusa','Jalan Selatan',3,19.95,.91],['Perosotan','Taman Salju',-5.32,-5.2,-.94],['Karnaval','Jalan Utara',-1.4,-21,PI],...trails.map(a=>[a.name,'Jalur kereta',0,a.z+9,0]),['Kembali ke awal','Alun-Alun',0,15.3,0,.115]]
function atlas(){
 panel('Peta desa','<p>Ketuk tempat di peta untuk langsung berkunjung.</p><div id="village"><div class="road"></div></div><h3>Tempat favorit</h3><div id="places"></div>')
 const village=$('village')
 const add=(label,x,z,fun,cls='')=>{
   let b=document.createElement('button');b.className='marker '+cls
   b.style.left=(50+x)+'%';b.style.top=(50+z)+'%'
   b.textContent=label;b.onclick=fun;village.append(b)
 }
 for(let b of buildings){
   const z=clamp(b.z,-40,40)
   add(b.name,b.sign*31,z*1.12,()=>travel(b.doorX-b.sign*2,b.doorZ,b.sign*PI/2),items.some(a=>a.room===b.id&&!a.got)?'marked':'')
 }
 add('★ Pohon',0,0,()=>travel(0,10,0,.18),'spot')
 add('Kereta',0,22,()=>travel(3,19.95,.91),'spot')
 add('Seluncur',-6,-12,()=>travel(-5.32,-5.2,-.94),'spot')
 add('Hutan',0,43,()=>travel(0,99),'spot')
 const me=game.room||player
 let point=document.createElement('i');point.style.left=(50+clamp(me.x*2.5,-47,47))+'%';point.style.top=(50+clamp(me.z*1.12,-48,48))+'%';village.append(point)
 for(let [name,sub,...args] of shortcuts){
   let b=document.createElement('button');b.className='glass';b.textContent=name;b.onclick=()=>travel(...args);$('places').append(b)
 }
}
function collection(){
 const total=amount(),go=nearest()
 panel('Christmas Decoration','<p><strong>'+total+' dari 20</strong> terkumpul. '+(total===20?'Pohon besar menantimu di alun-alun.':'Aktifkan Show Hint untuk mencari hiasan terdekat. Pilih benda di bawah untuk menuju area pencarian.')+'</p><button class="primary" id="guide">'+icon('map')+(total===20?'Ke pohon besar':'Lihat peta')+'</button><h3>'+(go?'Petunjuk terdekat':'Koleksi lengkap')+'</h3><div id="allItems"></div>')
 $('guide').onclick=go?atlas:()=>travel(0,10,0,.18)
 for(let it of [...items].sort((a,b)=>a===go?-1:b===go?1:a.got-b.got)){
   let b=document.createElement('button')
   b.className='glass'
   const label=it.area+(it.room==null?'':' · Lt. '+(it.floor+1))
   b.innerHTML=icon(it.got?'check':it.icon)+'<div>'+it.name+'<small>'+label+(it.got?'':' — '+it.hint)+'</small></div>'+(it.got?'':icon('go'))
   b.disabled=it.got
   b.onclick=()=>{
    const home=buildings[it.room]
    if(home){
      if(game.room===home)closePanel()
      else travel(home.doorX-home.sign*2,home.doorZ,home.sign*PI/2)
    }else{
     let [x,z]=Math.abs(it.z)>44?[0,it.z+8]:it.z>26?[0,25]:it.z>=9?[0,15.3]:it.z<-24?[1,-25]:it.z<-12?[0,-14]:it.z<0?[-.5,-7]:[0,7]
     travel(x,z,Math.atan2(it.x-x,z-it.z),-.025)
    }
    badge(it.hint,it.icon,4700)
   }
   $('allItems').append(b)
 }
}
let selectedSong=''
function settings(){
 panel('Jeda · '+game.name,'<button class="primary" id="resume">Lanjut menjelajah</button><p id="saveInfo">Progres tersimpan di tab ini. Muat ulang halaman untuk melanjutkan.</p><button id="quit">Keluar dari permainan</button><h3>Kontrol</h3><p>Gerakkan joystick kiri untuk berjalan. Usap ke kanan untuk menoleh ke kanan, atau ke atas untuk mendongak. Dekati warga, pintu, atau hiasan Natal untuk menampilkan aksi. Aktifkan <b>Show Hint</b> untuk melihat arah dan jarak ke benda terdekat. Gunakan tangga di sisi kanan ruangan.</p><p><b>WASD</b> berjalan · <b>Shift</b> lari · <b>Spasi</b> lompat · <b>E / Q</b> aksi · <b>F</b> melambai · <b>M</b> peta · <b>I</b> koleksi · <b>H</b> petunjuk · <b>Esc</b> kembali</p><button id="home" class="glass">'+icon('pin')+'Kembali ke alun-alun</button><h3>Tampilan & suara</h3><div id="sliders"></div><label>Salju turun<input type="checkbox" id="weather"></label><h3>Musik penutup</h3><p id="track"></p><label class="btn">Pilih lagu lokal<input type="file" id="userTrack" accept="audio/*"></label><p>Hanya diputar dari perangkat ini saat menghias pohon. Berkas tidak dikirim ke server.</p>')
 if(saveFailed)$('saveInfo').textContent='Progres belum bisa disimpan di tab ini.'
 $('quit').onclick=()=>{
  panel('Keluar dari permainan?','<p>Nama panggilan dan progres permainan ini akan dihapus, termasuk <strong>'+amount()+' hiasan Natal</strong> yang kamu temukan. Mulai lagi dari awal?</p><button id="cancelQuit" class="primary">Batal</button><button id="confirmQuit">Keluar dan hapus progres</button>')
  $('cancelQuit').onclick=settings
  $('confirmQuit').onclick=quitGame
 }
 $('resume').onclick=closePanel
 $('home').onclick=()=>travel(0,15.3,0,.115)
 $('weather').checked=snow;$('weather').onchange=e=>snow=e.target.checked
 const fields=[['Sensitivitas kamera',sensitivity,2,n=>sensitivity=n],['Resolusi',quality,1,n=>{quality=Math.max(.5,n);resize()}],['Musik',levels.music,1,n=>levels.music=n],['Suasana',levels.crowd,1,n=>levels.crowd=n],['Percakapan',levels.talk,1,n=>levels.talk=n]]
 fields.forEach(([title,value,max,change],i)=>{
   let label=document.createElement('label')
   label.innerHTML=title+'<input type="range" min="'+(i===0?.25:i===1?.5:0)+'" max="'+max+'" value="'+value+'" step=".05">'
   label.firstElementChild.oninput=e=>{change(+e.target.value);mixAudio(game,0)}
   $('sliders').append(label)
 })
 $('track').textContent=selectedSong||'Musik Natal orisinal. Anda juga bisa memilih rekaman We Wish You a Merry Christmas milik Anda.'
 $('userTrack').onchange=async e=>{
   let file=e.target.files[0]
   if(!file)return
   try{
    await finaleSong(file);selectedSong=file.name
    $('track').textContent='Siap diputar · '+file.name
   }catch{if($('track'))$('track').textContent='Lagu tidak terbaca. Pilih rekaman lain.'}
 }
}
begin().catch(err=>{console.error(err);$('status').textContent='Tidak bisa memuat desa. Aktifkan WebGL 2 dan muat ulang.'})
