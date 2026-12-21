// Keep the app shell in the timer's own directory. Never store OAuth callbacks,
// API requests, music, or any other page from the site in Cache Storage.
const version='mat-timer-3.1.2'
const scope=self.registration.scope
const assets=['./','index.html','app.js','style.css','icons.js','spotify.js','rest-fade.js','planner.js','session.js','saved.js','cues.js','icon.svg','icon-192.png','icon-512.png','manifest.webmanifest','fonts/kanit.woff2','fonts/inter.woff2','fonts/barlowcondensed.woff2']
const urls=new Set(assets.map(path=>new URL(path,scope).href))
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('mat-timer-')&&k!==version)await caches.delete(k)
  await clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url)
  if(req.method!=='GET'||!req.url.startsWith(scope)||url.searchParams.has('code')||url.searchParams.has('error')||url.searchParams.has('u'))return
  url.search=''
  if(!urls.has(url.href))return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    try{
      const result=await fetch(req,{cache:'no-cache'})
      if(result.ok&&!result.redirected){await cache.put(url.href,result.clone()).catch(()=>{});return result}
      return await cache.match(url.href)||result
    }catch{
      return await cache.match(url.href)||Response.error()
    }
  })())
})
