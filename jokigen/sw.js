// 電波がない場所でも同意書を開けるようにするファイル。触らなくて大丈夫です。
const CACHE = "jokigen-doui-v2";
const FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const old = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!old) return net;
    // 電波が弱いときは3秒で保存済みの画面に切り替える
    net.catch(() => {});
    return Promise.race([net.then(r => r.ok ? r : old).catch(() => old), new Promise(r => setTimeout(() => r(old), 3000))]);
  })());
});
