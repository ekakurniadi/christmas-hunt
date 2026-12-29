const tracks={},loops={},waiting={}
const ambient=['noel','crowd','steps','bells']
const loading=new Set()
let ctx,master,voice,ticket=0,lastGame,lastSpeed=0,report=()=>{}
export const levels={music:.46,crowd:.68,talk:.95,mute:false}
export function onAudioChange(fn){report=fn}
export function audioState(){
 if(levels.mute)return 'muted'
 if(ctx?.state!=='running')return 'suspended'
 if(loops.noel)return 'playing'
 return loading.has('noel')?'loading':'retry'
}
window.soundFile=(name,b64)=>{
 const job=waiting[name]
 if(!job)return
 const raw=atob(b64),bytes=new Uint8Array(raw.length)
 for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
 ctx.decodeAudioData(bytes.buffer).then(job.resolve,job.reject)
 delete waiting[name]
}
function buffer(name){
 return tracks[name]??=new Promise((resolve,reject)=>{
  waiting[name]={resolve,reject}
  if(window.noelPack?.[name]){window.soundFile(name,window.noelPack[name]);return}
  let script=document.createElement('script');script.src='./assets/'+name+'.js'
  script.onerror=()=>{script.remove();reject(new Error(name))};script.onload=()=>script.remove()
  document.head.append(script)
 }).catch(err=>{
  delete tracks[name];delete waiting[name]
  throw err
 })
}
async function layer(name){
 if(loading.has(name))return
 loading.add(name)
 try{
  const sound=await buffer(name)
  if(ctx.state==='closed')return
  const src=ctx.createBufferSource(),gain=ctx.createGain()
  gain.gain.value=0
  src.buffer=sound;src.loop=name!=='ending'
  src.connect(gain).connect(master)
  loops[name]?.src.stop()
  src.start()
  loops[name]={src,gain:gain.gain}
  src.onended=()=>{
   if(loops[name]?.src===src){delete loops[name];report()}
  }
  if(lastGame)mixAudio(lastGame,lastSpeed)
 }catch{console.warn('Audio '+name+' tidak tersedia')}
 finally{loading.delete(name);report()}
}
export function start(){
 const AudioEngine=window.AudioContext||window.webkitAudioContext
 if(!AudioEngine||levels.mute||document.hidden)return
 if(!ctx||ctx.state==='closed'){
   try{ctx=new AudioEngine()}catch{report();return}
   for(const key of Object.keys(loops))delete loops[key]
   ctx.onstatechange=report
   master=ctx.createGain()
   master.connect(ctx.destination)
 }
 // A resume requested during page load may stay pending until a real tap.
 // Retry synchronously inside the next activation, without duplicating loops.
 if(ctx.state!=='running')ctx.resume().then(report,report)
 master.gain.value=1
 for(const name of ambient)if(!loops[name])layer(name)
 report()
}
export function toggleSound(){
 levels.mute=['playing','loading'].includes(audioState())
 if(levels.mute){
   if(master)master.gain.value=0
   report()
 }else start()
}
export function stopVoice(){
 ticket++
 if(voice){voice.stop();voice=null}
}
// Each track contains eight greetings and a story. Times are in seconds.
const clipTimes=[
 [0,4.73,9.14,13.22,17.64,21.16,24.49,28,31.43,41.48],
 [0,3.53,7.25,10.7,15.28,19.06,23.47,28.09,30.78,40.83],
 [0,3.53,5.9,10.3,13.86,18.45,23.1,27.57,31.32,41.37],
 [0,3.1,7.53,10.47,14.02,18.76,22.97,26.78,30.38,40.43],
 [0,4.59,8.47,11.5,16.29,21.1,25.54,30.07,34.57,44.62],
 [0,3.42,7.15,11.98,15.19,18.26,22.93,26.57,29.32,39.37],
 [0,4.64,8.25,13.08,16.01,20.34,23.89,28.34,32.73,42.78],
 [0,3,6.97,11.12,15.82,20.3,24.36,27.13,31.72,41.77]
]
export async function say(a,k){
 stopVoice()
 if(levels.mute||!ctx)return
 const id=ticket
 try{
  let clip=await buffer('cast'+a.id%8)
  if(id!==ticket)return
  const node=ctx.createBufferSource(),gain=ctx.createGain()
  node.buffer=clip;voice=node
  node.onended=()=>{if(node===voice)voice=null}
  gain.gain.value=levels.talk*1.34
  node.playbackRate.value=a.kid?1.16:1+(Math.floor(a.id/8)%4)*.023
  node.connect(gain).connect(master)
  const times=clipTimes[a.id%8]
  node.start(0,times[k],times[k+1]-times[k])
 }catch{console.warn('Suara belum tersedia')}
}
export async function finaleSong(file){
 if(!file){delete tracks.ending;return}
 if(!ctx)throw Error()
 if(file)tracks.ending=Promise.resolve(await ctx.decodeAudioData(await file.arrayBuffer()))
}
export function finishMusic(){
 if(!ctx)return
 if(tracks.ending)layer('ending')
 else if(loops.noel)loops.noel.src.playbackRate.setTargetAtTime(1.08,ctx.currentTime,.65)
}
export function mixAudio(game,speed){
 lastGame=game;lastSpeed=speed
 if(!ctx)return
 let {room,ride,player,final}=game
 const talking=voice||game.chat
 let duck=talking?.34:1,t=ctx.currentTime
 function volume(key,level,fade=.37){
   let a=loops[key]
   if(a&&a.level!==level){a.gain.setTargetAtTime(level,t,fade);a.level=level}
 }
 const f=final>=0,custom=f&&tracks.ending
 let near=Math.max(.065,1-Math.max(0,Math.hypot(player.x,player.z)-6)/49)
 volume('noel',custom?0:levels.music*duck*(f?1.8:.9))
 volume('ending',custom?levels.music:0)
 volume('crowd',levels.crowd*duck*(room?.34:f?.61:near*1.89))
 volume('steps',!f&&!ride&&!room?Math.min(speed/2,1)*.46*levels.crowd:0,.057)
 volume('bells',levels.crowd*(ride==='sleigh'||final>7&&final<17?.87:room?0:Math.max(0,1-Math.hypot(player.x-5,player.z-16)/9)*.31))
 if(loops.noel&&!f&&loops.noel.src.playbackRate.value>1.001)loops.noel.src.playbackRate.setTargetAtTime(1,t,.43)
 master.gain.value=levels.mute?0:1
}
export function quiet(silent){
 if(!silent)start()
 else if(ctx&&ctx.state!=='closed')ctx.suspend().catch(()=>{})
}
