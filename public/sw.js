/* Deixa o app abrir sem internet. A publicação troca __VERSAO__ pelo número do commit. */
const V='treino-__VERSAO__';
const ARQ=['./','index.html','app.css','env.js','config.js','dados.js','nuvem.js','senha.js','motor.js','carga.js','feed.js','inicio.js','manifest.webmanifest','fonts/inter.woff2','icons/icon.svg','icons/icon-192.png','icons/icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('treino-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request).then(x=>{if(x.ok){const y=x.clone();caches.open(V).then(c=>c.put(e.request,y))}return x}).catch(()=>e.request.mode==='navigate'?caches.match('index.html'):Response.error())))});
