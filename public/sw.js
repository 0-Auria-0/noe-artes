// Guarda o ateliê no aparelho para abrir sem internet. Os dados ficam por conta do Firestore.
const V='noe-v10',BASE=['/atelie','/firebase-config.js','/css/atelie.css','/js/atelie.js','/lib/carregar.js','/lib/firebase-app-compat.js','/lib/firebase-auth-compat.js','/lib/firebase-firestore-compat.js','/fonts/youngserif.woff2','/fonts/karla.woff2','/fonts/karla-italic.woff2','/fonts/caveat.woff2','/icones/icone-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const fixo=/^\/(fotos|fonts|icones)\//.test(u.pathname);
  const rede=()=>fetch(e.request).then(r=>{if(!u.search&&r.ok&&r.type==='basic'&&!r.redirected){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r});
  e.respondWith(fixo?caches.match(e.request).then(r=>r||rede()):rede().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
