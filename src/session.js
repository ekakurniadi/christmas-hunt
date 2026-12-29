export const defaultName='K'
export function nickname(input){
 return String(input??'').normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu,'').replace(/\s+/gu,' ').trim().slice(0,24).trim()||defaultName
}

// Never store the name in a URL or send it to a server. The standalone HTML
// has its own history entry. The sandbox uses the launcher's dedicated port.
export async function openTab(onError){
 const decode=raw=>{
  try{
   const state=JSON.parse(raw)
   if(state?.v===1&&typeof state.name==='string'&&Array.isArray(state.items)&&Array.isArray(state.stars))return state
  }catch{}
  return null
 }
 let put,raw=''
 if(window===parent){
  raw=history.state?.noelTab
  put=value=>{
   const state={...history.state}
   if(value)state.noelTab=value
   else delete state.noelTab
   history.replaceState(state,'')
   return true
  }
 }else{
  // A cached game can be ready before the launcher's own script.
  for(const wait of [500,1500,3500]){
   const {port1,port2}=new MessageChannel()
   const waiting=[]
   raw=await new Promise(resolve=>{
    const timer=setTimeout(()=>{port1.close();resolve('')},wait)
    port1.onmessage=({data})=>{
     if(typeof data?.value==='string'){
      clearTimeout(timer)
      put=value=>new Promise(done=>{
       const timeout=setTimeout(()=>done(false),4000)
       waiting.push(ok=>{clearTimeout(timeout);done(ok)})
       port1.postMessage(value)
      })
      resolve(data.value)
     }else waiting.shift()?.(data?.ok===true)
    }
    parent.postMessage('noel-tab-v1',location.origin,[port2])
   })
   if(put)break
  }
 }
 let last=raw,result=true
 return {
  saved:decode(raw),
  async write(state){
   const value=state?JSON.stringify({v:1,...state}):''
   if(value===last)return result
   if(put)try{
    last=value;result=put(value)
    if(await result)return true
   }catch{}
   if(last===value)last=null
   onError()
   return false
  }
 }
}
