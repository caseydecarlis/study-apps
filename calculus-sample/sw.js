// Keeps the whole app on the phone. VERSION changes with every release.
const APP='study:calculus-sample:',VERSION=APP+'1-bae3206876',FILES=["./","index.html","style.css","js/data.js","js/fig.js","js/update.js","js/games.js","js/app.js","app.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>Promise.all(FILES.map(async f=>{const r=await fetch(f+'?v=bae3206876',{cache:'reload'});if(!r.ok)throw Error(f);await c.put(f,r)}))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(APP)&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
