import assert from 'node:assert/strict'
export function watchSound(){
 const edges=new WeakMap()
 const connect=AudioNode.prototype.connect,begin=AudioBufferSourceNode.prototype.start
 AudioNode.prototype.connect=function(dest,...args){
  edges.set(this,dest)
  return connect.call(this,dest,...args)
 }
 const rms=meter=>{
  const samples=new Float32Array(2048)
  meter.getFloatTimeDomainData(samples)
  return Math.sqrt(samples.reduce((sum,x)=>sum+x*x,0)/samples.length)
 }
 window.musicStarts=0
 AudioBufferSourceNode.prototype.start=function(...args){
  if(this.loop&&this.buffer?.duration>70){
   const volume=edges.get(this),master=edges.get(volume)
   window.soundEngine=this.context
   window.musicStarts++
   const music=this.context.createAnalyser(),total=this.context.createAnalyser()
   connect.call(volume,music)
   connect.call(master,total)
   window.readSound=()=>({state:this.context.state,music:rms(music),total:rms(total),master:master.gain.value,starts:window.musicStarts})
  }
  return begin.apply(this,args)
 }
}
export async function checkMusic(f){
 await f.waitForFunction(()=>window.readSound&&readSound().state==='running'&&readSound().total>.00005&&readSound().music>.00005,undefined,{timeout:15000})
 const info=await f.evaluate(()=>readSound())
 console.log('Playing',info)
 assert.equal(info.state,'running')
 assert.equal(info.master,1)
 assert.equal(info.starts,1)
}
export async function guidance(p,f){
 const tap=s=>f.locator(s).tap()
 const snap=async (name,w,h)=>{
  if(process.argv.includes('--quick'))return
  await p.setViewportSize({width:w,height:h})
  await p.waitForTimeout(180)
  await f.evaluate(()=>{qa.snap();qa.unpause()})
  assert(await f.locator('#wayfinder').isVisible(),'Show Hint on '+name)
 }
 const label=id=>f.locator('#'+id).textContent()
 await checkMusic(f)
 await tap('#showHint')
 assert.equal(await f.locator('#showHint').getAttribute('aria-checked'),'true')
 assert.equal(await label('goalName'),'Bintang Fajar')
 assert.equal(await label('goalDistance'),'4 m')
 await p.waitForFunction(()=>JSON.parse(history.state.noelTab).showHint)
 await p.reload()
 f=p.frames()[1]
 await f.waitForSelector('#load[hidden]',{state:'attached',timeout:60000})
 assert.equal(await f.locator('#showHint').getAttribute('aria-checked'),'true')
 await f.waitForFunction(()=>window.readSound)
 console.log('Restored audio before gesture',await f.evaluate(()=>readSound()))
 await p.touchscreen.tap(345,220)
 await checkMusic(f)
 await tap('#sound')
 await f.waitForFunction(()=>readSound().total===0)
 assert.equal((await f.evaluate(()=>readSound())).master,0)
 await tap('#sound')
 await checkMusic(f)
 await f.evaluate(()=>soundEngine.suspend())
 await f.waitForFunction(()=>document.getElementById('sound').dataset.state==='suspended')
 await tap('#sound')
 await checkMusic(f)
 await snap('tablet',1024,768)
 await snap('phone',390,844)
 await snap('landscape',844,390)
 await f.evaluate(()=>{qa.turn(-.68,-.12);qa.snap();qa.unpause()})
 assert(await f.locator('#beacon i').isVisible())
 await snap('desktop',1280,800)
 await f.evaluate(()=>{qa.jumpTo(-2,13,2);qa.snap();qa.unpause()})
 assert.equal(await label('goalName'),'Bintang Fajar')
 assert(await f.locator('#beacon i').isHidden())
 assert((await label('targets')).includes('Ambil Bintang Fajar'))
 await tap('#targets button:first-child')
 await f.waitForFunction(()=>document.getElementById('sum').textContent==='1')
 await f.evaluate(()=>{qa.snap();qa.unpause()})
 assert.notEqual(await label('goalName'),'Bintang Fajar')
 await tap('#showHint')
 assert(await f.locator('#wayfinder').isHidden())
 await p.keyboard.press('h')
 assert(await f.locator('#wayfinder').isVisible())
 await f.evaluate(()=>{
  qa.items.forEach(it=>it.got=it.id!==12)
  qa.jumpTo(-5.5,7,-Math.PI/2)
  qa.snap();qa.unpause()
 })
 assert.equal(await label('goalName'),'Kue Jahe')
 assert((await label('goalAction')).includes('Masuk Pâtisserie'))
 await f.evaluate(()=>qa.goRoom(qa.buildings[0]))
 await f.waitForFunction(()=>!qa.busy)
 await f.evaluate(()=>{qa.snap();qa.unpause()})
 assert.equal(await label('goalAction'),'Tangga ke lantai 2')
 await f.evaluate(()=>{qa.jumpTo(4,3.8);qa.snap();qa.unpause()})
 assert.equal(await label('goalAction'),'Naik ke lantai 2')
 await f.evaluate(()=>{qa.jumpTo(-2,4);qa.player.y=3.42;qa.snap();qa.unpause()})
 assert.equal(await label('goalAction'),'Lantai 2')
 await f.evaluate(()=>{qa.items[12].got=true;qa.snap();qa.unpause()})
 assert.equal(await label('goalName'),'Pohon Noël')
 assert.equal(await label('goalAction'),'Tangga ke lantai 1')
 console.log('Hint direction, next item, indoor guidance and completion passed')
}
