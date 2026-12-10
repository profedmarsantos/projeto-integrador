const cacheName = 'ifsp-pi-caderno-v3';
const assets = ['./','./index.html','./app.js','./core.js','./pdf.js','./editor.js','./style.css','./editor.css'];
for (const number of [1,2,3,4]) assets.push('./files/formulario/pagina-0'+number+'.webp');
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(
    assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}))
  )));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ifsp-pi-caderno-') && k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const paths=assets.map(path=>new URL(path,self.registration.scope).href);
  if(paths.includes(event.request.url)) event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(event.request)) || fetch(event.request)));
});
