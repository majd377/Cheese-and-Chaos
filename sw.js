const prefix='cheese-pulse-'+encodeURIComponent(self.registration.scope)+'-',name=prefix+'a7eeed1958'
const url=p=>new URL(p,self.registration.scope).href
const assets=['./','./game-a7eeed1958.js','./mouse-180.png','./mouse-192.png','./mouse-512.png','./mouse-mask.png','./manifest.webmanifest'].map(url)
const valid=(r,src)=>r.ok&&!r.redirected&&new URL(r.url).origin===self.location.origin&&(!src.endsWith('.png')||r.headers.get('content-type')?.startsWith('image/'))
async function storeAsset(cache,src){
 const r=await fetch(src,{credentials:'same-origin',cache:'no-cache'})
 if(!valid(r,src)||src.endsWith('.js')&&!r.headers.get('content-type')?.includes('javascript'))throw Error('Incomplete asset')
 if(src===assets[0]&&!(await r.clone().text()).includes('a7eeed1958'))throw Error('Version mismatch')
 await cache.put(src,r)
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name)
 await Promise.all(assets.map(src=>storeAsset(cache,src)))
 if(await cache.match(assets[0]))await self.skipWaiting()
 else throw Error('Game unavailable')
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET')return
 const src=req.url===url('./index.html')?assets[0]:req.url
 if(!assets.includes(src))return
 if(src===assets[1]){
  e.respondWith(caches.open(name).then(async cache=>(await cache.match(src))||fetch(req)))
  return
 }
 e.respondWith((async()=>{
  try{return await fetch(req)}
  catch(err){const cached=await (await caches.open(name)).match(src);if(cached)return cached;throw err}
 })())
})
