const CACHE = "crishark-v10.16"; // mude o número (v4, v5...) quando atualizar o app
const SHELL = ["/Painel-Crishark/", "/Painel-Crishark/index.html", "/Painel-Crishark/manifest.json", "/Painel-Crishark/icon-180.png", "/Painel-Crishark/icon-192.png", "/Painel-Crishark/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  // Página: rede primeiro (pega versão nova); sem internet, usa a guardada
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put("/Painel-Crishark/index.html", copy)); return res; })
        .catch(() => caches.match("/Painel-Crishark/index.html"))
    );
    return;
  }

  // Resto (ícones, fontes do Google): cache primeiro, atualiza em segundo plano
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
