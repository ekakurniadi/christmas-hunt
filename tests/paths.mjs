import assert from 'node:assert/strict'
import {buildings,slide} from '../src/world.js'
import {walkRoom,upstairs} from '../src/interior.js'
import {items} from '../src/quest.js'
import {opening} from '../src/dialogue.js'
import {nearestDecoration,bearing,destination} from '../src/guidance.js'
import {loop} from '../src/engine.js'
import {nickname} from '../src/session.js'
assert.equal(nickname('  '),'K')
assert.equal(nickname('  Kai  '),'Kai')
for(const lines of opening){
  for(const line of lines.slice(0,8))assert(line.includes('{name}'))
}
assert.equal(new Set(opening.flatMap(arr=>arr.slice(0,8))).size,64)
assert.equal(new Set(items.map(a=>a.name)).size,20)
assert.equal(buildings.length,16)
assert.equal(upstairs(4,0,0),1.71)
assert.equal(walkRoom({x:2.9,y:0,z:0},3.1,0),false)
assert.equal(walkRoom({x:3.8,y:3.42,z:3.1},3.8,2.95),false)
assert.equal(walkRoom({x:3.8,y:0,z:-3.1},3.8,-2.95),false)
assert(Math.abs(bearing({x:0,z:loop/2-2},0,-loop/2+3).distance-5)<.01)
const game={player:{x:0,y:0,z:15.3},room:null}
assert.equal(nearestDecoration(game).id,0)
for(const item of items){
  game.player={x:item.x,y:item.y,z:item.z}
  game.room=buildings[item.room]||null
  assert.equal(nearestDecoration(game),item)
  const goal=destination(game,item)
  assert.equal(goal.name,item.name)
  assert.deepEqual([goal.x,goal.z],[item.x,item.z])
}
game.player={x:0,z:15.3,y:0}
game.room=null
assert.equal(destination(game,null).name,'Pohon Noël')
game.done=true
assert.equal(destination(game,null).name,'Kado Santa')
game.opened=true
assert.equal(destination(game,null).name,'Koleksi lengkap')
console.log('All 20 items, 64 greetings and stair collisions verified')
