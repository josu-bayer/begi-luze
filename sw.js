var CACHE_NAME = "begi-luze-v10";
var APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png"
];
// Firebase SDK: bertsio finkoa da, cache-tik lehenengo (index.html-eko URL berberak)
var SDK = [
  "https://www.gstatic.com/firebasejs/12.17.0/firebase-app.js",
  "https://www.gstatic.com/firebasejs/12.17.0/firebase-firestore.js"
];
var ITXAROTEA_MS = 4000;

self.addEventListener("install", function(event){
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      // SDK-ak huts eginda be instalazinoa ez da apurtu behar
      return Promise.all([
        cache.addAll(APP_SHELL.map(function(u){ return new Request(u, { cache: "reload" }); })),
        cache.addAll(SDK).catch(function(){})
      ]);
    })
  );
});

self.addEventListener("activate", function(event){
  event.waitUntil(
    caches.keys().then(function(names){
      return Promise.all(
        names.filter(function(name){ return name !== CACHE_NAME; })
             .map(function(name){ return caches.delete(name); })
      );
    }).then(function(){ return self.clients.claim(); })
  );
});

// Saretik ekarri eta, ondo badago bakarrik, cache-an gorde
function saretik(event, req){
  return fetch(req).then(function(res){
    if (res.ok) {
      var copy = res.clone();
      var gorde = caches.open(CACHE_NAME).then(function(cache){ return cache.put(req, copy); }).catch(function(){});
      try { event.waitUntil(gorde); } catch (e) {} // erantzuna jada cache-tik emonda egon daiteke
    }
    return res;
  });
}

function cachetik(req){
  return caches.match(req).then(function(cached){
    return cached || (req.mode === "navigate" ? caches.match("./index.html") : undefined);
  });
}

self.addEventListener("fetch", function(event){
  var req = event.request;
  if (req.method !== "GET") return;

  if (SDK.indexOf(req.url) !== -1) {
    event.respondWith(caches.match(req.url).then(function(c){ return c || saretik(event, req); }));
    return;
  }
  if (new URL(req.url).origin !== self.location.origin) return;

  // Sarea lehenengo; huts egin edo motelegi badoa, cache-a
  event.respondWith(new Promise(function(resolve, reject){
    var sarea = saretik(event, req);
    var t = setTimeout(function(){
      cachetik(req).then(function(c){ if (c) resolve(c); });
    }, ITXAROTEA_MS);
    sarea.then(function(res){
      clearTimeout(t);
      if (res.status < 500) { resolve(res); return; }
      cachetik(req).then(function(c){ resolve(c || res); });
    }, function(err){
      clearTimeout(t);
      cachetik(req).then(function(c){ if (c) resolve(c); else reject(err); });
    });
  }));
});
