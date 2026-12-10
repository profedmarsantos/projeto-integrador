const cacheName = 'ifsp-pi-caderno-v6';
const assets = ['./','./index.html','./app.js?v=5','./core.js?v=5','./pdf.js?v=5','./editor.js?v=6','./style.css?v=5','./editor.css?v=6'];
for (const number of [1,2,3,4]) assets.push('./files/formulario/pagina-0'+number+'.webp');
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(
    assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}))
  )).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ifsp-pi-caderno-') && k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const paths=assets.map(path=>new URL(path,self.registration.scope).href);
  const url=new URL(event.request.url);
  if(event.request.mode==='navigate') url.search='';
  if(paths.includes(url.href)) event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(url.href)) || fetch(event.request)));
});
