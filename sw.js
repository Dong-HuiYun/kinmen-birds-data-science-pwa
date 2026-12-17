// 金門鳥類資料科學互動儀表板 PWA service worker
const CACHE = "kinmen-birds-pwa-v6";
const APP_SHELL = ["./", "index.html", "manifest.webmanifest", "icon.svg", "icon-maskable.svg", "data.js", "app-1.js", "app-2.js"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET") return;
  // API 與其他跨域請求一律走網路，確保即時資料；離線時儀表板內建快照備援
  if (url.origin !== self.location.origin) return;
  // 同源：網路優先，離線退回快取
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request).then((hit) => hit || caches.match("index.html")))
  );
});
