// 同じサイトのファイルは「ネット優先、だめならキャッシュ」なので、更新は自動で反映されます。
// （ビルドで名前が変わるファイルは、最初に開いたときに自動でキャッシュされます）
const VERSION = "kakeibo-v6";
const FILES = [
  "/",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // 他サイト、ログイン(/.auth)、API(/api) は Service Worker を通さない（古い内容が残らないように）
  if (url.origin !== location.origin || url.pathname.startsWith("/api/") || url.pathname.startsWith("/.auth/")) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match("/")))
  );
});
