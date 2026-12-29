/* Irriga 360 (antigo Protocolo de Projetos) — service worker (deixa o app instalável).
   Sempre busca a versão nova na internet primeiro; o guardado só é usado se estiver sem conexão. */
var CACHE = "protocolo-bi-v4", CFG = "protocolo-bi-cfg";   // CFG: quem recebe as notificações (gravado pelo app)
var ARQS = ["./protocolo.html", "./manifest.json", "./logo-bolsa.png", "./logo-netafim.png", "./i360-192.png", "./i360-512.png", "./i360-maskable.png", "./i360-apple.png", "./irriga360-logo.png", "./irriga360-marca.png", "./fluxograma.html"];
self.addEventListener("install", function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){ return Promise.all(ARQS.map(function(u){ return c.add(new Request(u,{cache:"reload"})).catch(function(){}); })); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.map(function(k){ return (k===CACHE || k===CFG) ? null : caches.delete(k); })); })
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

/* ---------- notificações (v1.23) ----------
   O script da planilha manda um "toque" sem conteúdo; aqui buscamos as novidades e mostramos o alerta. */
function lerCfg(){ return caches.open(CFG).then(function(c){ return c.match("./__cfg"); }).then(function(r){ return r ? r.json() : null; }).catch(function(){ return null; }); }
function gravarCfg(o){ return caches.open(CFG).then(function(c){ return c.put("./__cfg", new Response(JSON.stringify(o), {headers:{"content-type":"application/json"}})); }); }
async function avisar(){
  var cfg = await lerCfg(), novos = [], teste = false;
  if(cfg && cfg.url && cfg.contas){
    for(var i = 0; i < cfg.contas.length; i++){
      var k = cfg.contas[i];
      try{
        var r = await fetch(cfg.url + "?" + new URLSearchParams({acao:"avisos", codigo:k.codigo, pin:k.pin, desde:k.ultimo || ""}));
        var j = await r.json();
        if(j.ok){ if(j.teste) teste = true; (j.avisos || []).forEach(function(a){ novos.push(a); if(!k.ultimo || a.em > k.ultimo) k.ultimo = a.em; }); }
      }catch(err){}
    }
    await gravarCfg(cfg).catch(function(){});
  }
  var titulo, corpo;
  if(novos.length === 1){
    var a = novos[0];
    titulo = a.status + " — " + a.numero;
    corpo = (a.cliente || "") + (a.propriedade ? " · " + a.propriedade : "") + "\n" + (a.tipo === "msg" ? "" : "Por ") + a.resp + (a.obs ? ": “" + a.obs + "”" : "");
  } else if(novos.length > 1){
    titulo = novos.length + " novidades nos seus protocolos";
    corpo = novos.slice(0, 4).map(function(a){ return a.numero + ": " + a.status + (a.cliente ? " (" + a.cliente + ")" : ""); }).join("\n");
  } else if(teste){
    titulo = "Notificações ativas ✓";
    corpo = "Este aparelho vai avisar a cada novidade nos seus protocolos.";
  } else {
    titulo = "Irriga 360";
    corpo = "Há novidades nos seus protocolos — toque para ver.";
  }
  self.clients.matchAll({type:"window", includeUncontrolled:true}).then(function(cs){ cs.forEach(function(c){ c.postMessage({tipo:"avisos"}); }); });
  var um = novos.length === 1 && novos[0].fluxo ? novos[0].numero : "";   // v1.25: tocar abre o protocolo
  return self.registration.showNotification(titulo, {body:corpo, icon:"i360-192.png", badge:"i360-192.png", tag:"protocolo-avisos", renotify:true,
    data:{url:"./protocolo.html" + (um ? "#p=" + encodeURIComponent(um) : ""), numero:um}});
}
self.addEventListener("push", function(e){ e.waitUntil(avisar()); });
self.addEventListener("notificationclick", function(e){
  e.notification.close();
  var d = e.notification.data || {};
  e.waitUntil(self.clients.matchAll({type:"window", includeUncontrolled:true}).then(function(cs){
    for(var i = 0; i < cs.length; i++){ if(cs[i].url.indexOf("protocolo.html") >= 0 && "focus" in cs[i]){ cs[i].postMessage({tipo:"avisos", abrir:d.numero || ""}); return cs[i].focus(); } }
    return self.clients.openWindow(d.url || "./protocolo.html");
  }));
});
