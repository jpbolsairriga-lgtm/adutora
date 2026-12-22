/* Protocolo de Projetos — service worker (deixa o app instalável).
   Sempre busca a versão nova na internet primeiro; o guardado só é usado se estiver sem conexão. */
var CACHE = "protocolo-bi-v1";
var ARQS = ["./protocolo.html", "./manifest.json", "./logo-bolsa.png", "./logo-netafim.png", "./icon-192.png", "./icon-512.png", "./icon-maskable.png", "./apple-touch-icon.png"];
self.addEventListener("install", function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){ return Promise.all(ARQS.map(function(u){ return c.add(new Request(u,{cache:"reload"})).catch(function(){}); })); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.map(function(k){ return k===CACHE ? null : caches.delete(k); })); })
    .then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var req = e.request; if(req.method !== "GET") return;
  var url = new URL(req.url); if(url.origin !== self.location.origin) return;   // planilha, mapas etc.: direto na internet
  e.respondWith(fetch(req).then(function(r){
    if(r && r.ok){ var cp = r.clone(); caches.open(CACHE).then(function(c){ c.put(req, cp); }); }
    return r;
  }).catch(function(){ return caches.match(req, {ignoreSearch:true}); }));
});
