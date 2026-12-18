// Only this project's static HTML. Never cache names, scores or other Pages sites.
const root = new URL(self.registration.scope);
const page = new URL('index.html',root).href;
const prefix = 'mahjong-quick-ref-shell-';
const version = prefix+'2.0.0';
async function update(){
 const response = await fetch(page,{cache:'no-store'});
 if(!response.ok || response.redirected || !response.headers.get('Content-Type')?.includes('text/html'))throw Error('App unavailable');
 const cache=await caches.open(version);
 await cache.put(page,response.clone());
 return response;
}
self.addEventListener('install',ev=>ev.waitUntil(update().then(()=>self.skipWaiting())));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',ev=>{
 const r=ev.request,url=new URL(r.url);
 if(r.method!=='GET'||r.mode!=='navigate'||url.origin!==root.origin||![root.pathname,new URL(page).pathname].includes(url.pathname))return;
 const fresh=update();
 ev.waitUntil(fresh.then(()=>{},()=>{}));
 ev.respondWith((async()=>{
  const cached=await (await caches.open(version)).match(page);
  if(!cached)return fresh;
  return Promise.race([fresh.catch(()=>cached),new Promise(resolve=>setTimeout(()=>resolve(cached),1600))]);
 })());
});
