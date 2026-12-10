const V='mm-v48',MC='mm-models';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'])));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==MC).map(k=>caches.delete(k)))));self.clients.claim()});
/* 大模型（網址帶 ?v=內容雜湊）放在獨立快取 mm-models：換版不清掉；內容改了雜湊就變，會重新下載並刪掉舊的那份 */
function modelGet(r,u){return caches.open(MC).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&u.search){const cp=res.clone();
 c.keys().then(ks=>Promise.all(ks.filter(k=>{const ku=new URL(k.url);return ku.pathname===u.pathname&&ku.search!==u.search}).map(k=>c.delete(k)))).then(()=>c.put(r,cp))}return res})))}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(/\/models\/[^/]+\.json$/.test(u.pathname)&&u.search){e.respondWith(modelGet(r,u));return}
 const net=()=>fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res});
 if(r.mode==='navigate'||u.pathname.endsWith('.html')){e.respondWith(net().catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
 e.respondWith(caches.match(r).then(m=>m||net()))});
