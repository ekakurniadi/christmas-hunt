import {build} from 'esbuild'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const access=`
window.qa={player,game,scene,renderer,enterRoom,get busy(){return transit},get roomGeo(){return roomGeo},move,drawActions,tick,setup,people,step,items,blocks,buildings,amount,pickAction,ride,endRide,goRoom,leaveRoom,startFinale,talk,endChat,actions:()=>actions.map(a=>a.label),getPos:()=>[player.x,player.y,player.z],snap(){paused=false;frame(last+16);paused=true;return {...renderer.info.render}},unpause(){paused=false},turn(y,p=0){player.yaw=yaw=y;player.pitch=pitch=p},jumpTo}
`
export async function instrument(){
 let game=fs.readFileSync('src/game.js','utf8').replace('requestAnimationFrame(frame)','').replace('frame(0)','frame(0);console.log(JSON.stringify(renderer.info.render))')
 return (await build({stdin:{contents:game+access,resolveDir:process.cwd()+'/src'},bundle:true,write:false,format:'iife'})).outputFiles[0].text
}
export async function flow(f,p){
 const snap=async (name)=>{
  const r=await f.evaluate(()=>qa.snap())
  console.log(name,r)
 }
 const wait=()=>f.waitForFunction(()=>!qa.busy,undefined,{timeout:15000})
 const act=async label=>{
   let choices=await f.evaluate(()=>{qa.unpause();qa.drawActions();return qa.actions()})
   let i=choices.findIndex(x=>x.startsWith(label))
   assert(i!==-1,'Expected '+label+' from '+choices)
   await f.evaluate(i=>qa.pickAction(i),i)
 }
 await p.setViewportSize({width:1000,height:680});await f.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 await p.mouse.move(640,250)
 await p.mouse.down()
 await p.mouse.move(730,180,{steps:3})
 await p.mouse.up()
 assert(await f.evaluate(()=>qa.player.yaw>.3&&qa.player.pitch>.3))
 await f.evaluate(()=>qa.jumpTo(0,15.3,0,.115))
 await wait()
 await act('Sapa')
 await f.evaluate(()=>{for(let i=0;i<90;i++)qa.tick(.016)})
 await snap('talk')
 await f.evaluate(()=>{qa.game.chat.person.waveUntil=0})
 await f.evaluate(()=>document.querySelector('#responses button').click())
 await f.evaluate(()=>document.querySelector('#responses button').click())
 await f.evaluate(()=>qa.endChat())
 await f.evaluate(()=>qa.jumpTo(1.18,12.67,0,-.02))
 await snap('face')
 await f.evaluate(()=>{qa.jumpTo(-6.49,16.35,0,-.46);qa.snap()})
 await act('Sapa')
 await f.evaluate(()=>{for(let i=0;i<45;i++)qa.tick(.016)})
 await snap('kid')
 await f.evaluate(()=>qa.endChat())
 await f.evaluate(()=>qa.jumpTo(-5.97,7,-Math.PI/2))
 await act('Masuk')
 await wait()
 await snap('indoor')
 let stairs=await f.evaluate(()=>{
   qa.unpause()
   const q=qa,p=q.player
   const path=[]
   function walk(x,z){
    let dx=(x-p.x)/100,dz=(z-p.z)/100
    for(let j=0;j<100;j++)q.move(p.x+dx,p.z+dz)
    path.push(q.getPos().map(a=>Number(a.toFixed(2))))
   }
   walk(4,3.94);walk(4,-3.8);walk(.6,-3.8);walk(.6,3.66);walk(-2,3.66)
   return path
 })
 console.log('stairs',stairs)
 assert(stairs[1][1]===3.42)
 await act('Ambil')
 await f.evaluate(()=>qa.turn(Math.PI))
 await snap('upstairs')
 const exitPath=await f.evaluate(()=>{
   const q=qa,p=q.player
   for(let [x,z] of [[.6,3.66],[.6,-3.8],[4,-3.8],[4,3.91],[0,3.91]]){
    let dx=(x-p.x)/100,dz=(z-p.z)/100
    for(let j=0;j<100;j++)q.move(p.x+dx,p.z+dz)
   }
   return q.getPos()
 })
 assert(exitPath[1]===0,'stairs down')
 await act('Keluar')
 await wait()
 await f.evaluate(()=>qa.jumpTo(3,19.94,.91))
 await act('Naik')
 await wait()
 await snap('sleigh')
 await f.evaluate(()=>{qa.tick(2);qa.endRide()})
 await wait()
 await f.evaluate(()=>qa.jumpTo(0,-86))
 await snap('tunnel')
 await f.evaluate(()=>qa.jumpTo(-6.45,-5.38,-.91))
 await snap('slide')
 await act('Main')
 await wait()
 await f.evaluate(()=>qa.tick(4))
 await wait()
 await f.evaluate(()=>qa.jumpTo(0,15.3,0,.115))
 await snap('update')
 const pathTest=await f.evaluate(async()=>{
   const {player:p,items,buildings,game,jumpTo,move}=qa
   const check=(x,z,w,d,targets)=>{
    jumpTo(x,z)
    const queue=[[x,0,z]],visited=new Set()
    for(let i=0;i<queue.length;i++){
     const [a,h,b]=queue[i]
     for(const [u,v] of [[.375,0],[-.375,0],[0,.375],[0,-.375]]){
      if(Math.abs(a+u-x)>w||Math.abs(b+v-z)>d)continue
      const key=[a+u,b+v,Math.round(h/3)].join('/')
      if(visited.has(key))continue
      visited.add(key)
      p.x=a;p.z=b;p.y=h
      move(a+u,b+v)
      if(p.x!==a||p.z!==b)queue.push([p.x,p.y,p.z])
     }
    }
    return targets.filter(it=>!queue.some(([xx,yy,zz])=>Math.abs(yy-(it.y||0))<.4&&Math.hypot(xx-it.x,zz-it.z)<1.5)).map(it=>it.name)
   }
   const outdoors=items.filter(a=>a.room==null)
   const missing=check(0,15,11,60,[...outdoors.filter(it=>Math.abs(it.z)<60),...buildings.map(a=>({x:a.doorX,z:a.doorZ,name:a.name}))])
   for(const item of outdoors.filter(it=>Math.abs(it.z)>60))missing.push(...check(0,item.z+9,5,12,[item]))
   for(let i=0;i<16;i++){
    game.room=buildings[i]
    qa.enterRoom(qa.roomGeo,game.room)
    missing.push(...check(0,3.94,6,10,items.filter(it=>it.room===i).concat([{x:4,y:3.42,z:-4,name:'Landing '+i}])))
   }
   game.room=null
   jumpTo(0,15.3)
   return missing
 })
 console.log('Unreachable destinations',pathTest)
 assert.deepEqual(pathTest,[])
 const verified=await f.evaluate(async()=>{
  const q=qa,results=[]
  const delay=()=>new Promise(r=>{
   const ready=()=>q.busy?requestAnimationFrame(ready):r()
   ready()
  })
  q.unpause()
  for(let b of q.items){
    if(b.got)continue
    if(b.room!=null){q.goRoom(q.buildings[b.room]);await delay()}
    q.jumpTo(b.x,b.z+.74);q.player.y=b.y
    q.drawActions()
    q.pickAction(q.actions().indexOf('Ambil '+b.name))
    if(!b.got)throw Error("Ornament "+b.name+q.actions()+q.game.room?.name)
    if(b.room!=null){q.leaveRoom();await delay()}
    results.push(b.name)
  }
  return [q.amount(),results]
 })
 console.log('collected',verified)
 assert.equal(verified[0],20)
 await f.evaluate(()=>qa.jumpTo(0,4.9))
 await act('Hias')
 await wait()
 await f.evaluate(()=>qa.tick(4))
 await snap('magical')
 await f.evaluate(()=>{qa.tick(7.7);for(let i=0;i<20;i++)qa.tick(.016)})
 await snap('santa')
 assert.equal(await f.locator('#finale').textContent(),'Santa datang! Lihat ke atas, K!')
 await f.evaluate(()=>qa.tick(9))
 await snap('completed')
 assert(await f.evaluate(()=>qa.game.done))
 console.log('game tests passed')
}
