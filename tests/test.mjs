import {guidance,watchSound} from "./guidance.mjs"
const hints=process.argv.includes("guidance")
import {touch} from "./touch.mjs"
import {session} from "./session.mjs"
const mobile=process.argv.includes("touch"),portable=process.argv.includes("portable")
const reload=process.argv.includes("session")
import {flow,instrument} from "./flow.mjs"
const app=mobile||reload||hints||process.argv.includes("flow")?await instrument():null
import assert from 'node:assert/strict'
import {launchBrowser} from './browser.mjs'
const b=await launchBrowser(hints)
try{
 const p=await b.newPage({hasTouch:mobile||reload||hints,deviceScaleFactor:process.argv.includes('--quick')?.5:1,viewport:reload?{width:390,height:844}:app?{width:900,height:660}:{width:1360,height:820}})
 p.on('console',m=>console.log(m.type(),m.text().slice(0,800)))
 const errors=[]
 p.on('pageerror',m=>errors.push(String(m)))
 await p.route('**/*',async route=>{
  const file=new URL(route.request().url()).pathname.slice('/game/'.length)
  if(portable&&file==='')return route.fulfill({path:'Christmas-Hunt.html',contentType:'text/html'})
  if(portable&&file)throw new Error('Unexpected external request in standalone build '+file)
  if(app&&file==="game.js")return route.fulfill({contentType:"application/javascript",body:app})
  if(file==='')return route.fulfill({contentType:'text/html',body:'<script defer src="./launcher.js"></script><iframe src="index.html" style="position:fixed;inset:0;border:0;width:100%;height:100%" sandbox="allow-scripts"></iframe>'})
  if(file==='launcher.js')return route.fulfill({contentType:'application/javascript',path:'tests/launcher.js'})
  if(!/^(assets\/[\w.-]+|index.html|game.js|style.css)$/.test(file))return route.abort()
  return route.fulfill({path:'dist/'+file,headers:{'Access-Control-Allow-Origin':'*'}})
 })
 if(hints)await p.addInitScript(watchSound)
 if(mobile||portable)await p.addInitScript(()=>{window.played=[];const orig=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){window.played.push(this.buffer.duration);return orig.apply(this,args)}})
 const t=Date.now()
 await p.goto('https://local.test/game/')
 const f=portable?p.mainFrame():p.frames()[1]
 await f.waitForSelector('#load[hidden]',{state:'attached',timeout:60000})
 console.log('ready',Date.now()-t)

 assert.equal(await f.title(),'Christmas Hunt')
 assert.equal(await f.locator('#welcomeTitle').textContent(),'Christmas Hunt')
 assert.equal(await f.locator('#nameNote').textContent(),'Kalau dilewati, namamu K.')
 if(!app&&!portable){
  for(const [width,height] of [[320,568],[375,812],[390,844],[844,390],[1360,820]]){
   await p.setViewportSize({width,height})
   const ok=await f.evaluate(async()=>{
    await document.fonts.ready
    const title=document.getElementById('welcomeTitle')
    const box=title.getBoundingClientRect()
    const panel=title.parentElement.getBoundingClientRect()
    return box.height<parseFloat(getComputedStyle(title).lineHeight)*1.1&&
      title.scrollWidth<=title.clientWidth+1&&panel.left>=0&&panel.right<=innerWidth&&panel.bottom<=innerHeight+1
   })
   assert(ok,'Welcome screen at '+width+'x'+height)
  }
 }
 if(!reload)await f.locator('#skip').click({timeout:45000})
 if(!reload)assert.equal(await f.title(),'Christmas Hunt · K')
 if(hints)await guidance(p,f)
 else if(reload)await session(p,f)
 else if(portable){
  await p.mouse.click(660,240)
  await p.waitForTimeout(2000)

  const tracks=await f.evaluate(()=>played)
  if(tracks.length!==4)throw Error('Failed to play all ambient audio')
  await p.reload()
  await f.waitForSelector('#load[hidden]',{state:'attached',timeout:60000})
  if(await f.locator('#welcome').isVisible())throw Error('Standalone session lost')
  console.log('standalone ok',tracks)
 }
 else if(mobile)await touch(p,f)
 else if(app)await flow(f,p)
 else
 for(let [name,width,height] of [['desk',1360,820],['phone',390,844],['narrow',320,568],['small',361,760],['tablet',1024,768],['portrait',768,1024],['landscape',844,390]]){
  await p.setViewportSize({width,height})
  await f.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>res(1)))))
  const controls=await f.evaluate(()=>{
   const box=id=>document.getElementById(id).getBoundingClientRect()
   const stick=box('stick'),bar=box('taskbar'),hint=box('hint')
   const overlap=(a,b)=>Math.min(a.right,b.right)>Math.max(a.left,b.left)&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)
   return {diameter:stick.width,overlap:overlap(box('location'),box('atlas'))||box('location').height>parseFloat(getComputedStyle(document.getElementById('location')).lineHeight)*1.1||overlap(stick,bar)||overlap(stick,hint)||overlap(bar,hint)}
  })
  console.log(name,controls)
  if(controls.overlap)throw Error('Controls overlap on '+name)

  console.log(name,Date.now()-t)
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
