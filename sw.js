// Offline-Cache: erst Netz (mit Zeitlimit, damit Updates ankommen), sonst Cache. Daten liegen nicht hier, sondern im localStorage.
// Netzabrufe am HTTP-Cache vorbei. Nur echte App-Antworten übernehmen: keine Umleitung (abgelaufene Anmeldung → Anmeldeseite), nur eigene Herkunft.
const C='einsatzdoku-v21',F=['./','Einsatzdoku.html','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||u.origin!=location.origin||u.pathname.startsWith('/.auth/'))return;// Anmeldung (Azure) nie über den Cache
 // Fehler- oder Anmeldeantwort (404, 401/403, Umleitung zur Anmeldung, nicht erreichbar): gespeicherte Version nehmen, wenn vorhanden
 const ca=()=>caches.match(q,{ignoreSearch:true});
 e.respondWith(Promise.race([fetch(q.url,{cache:'no-cache'}).then(r=>{if(r.ok&&!r.redirected&&r.type=='basic'){const k=r.clone();caches.open(C).then(c=>c.put(q,k));return r}return ca().then(x=>x||r)}),new Promise((_,n)=>setTimeout(n,3000))])
  .catch(()=>ca().then(r=>r||fetch(q))))});
