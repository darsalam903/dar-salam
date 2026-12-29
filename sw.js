/* Gestion Dar Salam - fonctionnement sans connexion (v5) */
const V="dar-6";
const CORE=["./","app.js?v=2","icon.png"];
const LIBS=["https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js","https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.6/JsBarcode.all.min.js","https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"]; /* Excel, codes-barres et codes QR gardes d'avance ; un echec ne bloque jamais l'application */ function libs(){return caches.open("dar-ext").then(c=>Promise.all(LIBS.map(u=>c.match(u).then(h=>h||fetch(u,{mode:"cors"}).then(res=>res.ok?c.put(u,res):null)).catch(()=>null))))} const MAN="{\"name\": \"Gestion Dar Salam\", \"short_name\": \"Dar Salam\", \"start_url\": \"./\", \"scope\": \"./\", \"display\": \"standalone\", \"background_color\": \"#F3F6F2\", \"theme_color\": \"#0A5232\", \"lang\": \"fr\", \"icons\": [{\"src\": \"icon.png\", \"sizes\": \"512x512\", \"type\": \"image/png\", \"purpose\": \"any\"}] }";
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=="dar-ext").map(k=>caches.delete(k)))).then(()=>self.clients.claim()).then(()=>libs()))});
const EXT=/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)\//;
function fresh(r,key){return fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(key||r,cp))}return res})}
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.origin===location.origin){const p=u.pathname;
  if(p.endsWith("/manifest.webmanifest")){e.respondWith(new Response(MAN,{headers:{"Content-Type":"application/manifest+json"}}));return}
  if(r.mode==="navigate"){const net=fresh(new Request(r.url,{cache:"no-cache"}),"./");e.respondWith(Promise.race([net,new Promise(ok=>setTimeout(()=>ok(null),3500))]).then(res=>res||caches.match("./").then(h=>h||net)).catch(()=>caches.match("./")));return}
  e.respondWith(caches.match(r).then(hit=>{const net=fresh(r).catch(()=>hit);return hit||net}));return}
 if(EXT.test(r.url)){e.respondWith(caches.open("dar-ext").then(c=>c.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res}).catch(()=>hit);return hit||net})))}
});
