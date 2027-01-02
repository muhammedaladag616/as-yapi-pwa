// AS YAPI MARKET - Çevrimdışı çalışma için service worker
// Güncelleme yaptığınızda aşağıdaki sürüm numarasını artırın.
const CACHE_NAME = 'as-yapi-pwa-2027-14-0';
const CORE = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-180.png'];
const NET_TIMEOUT_MS = 3500;
self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(caches.open(CACHE_NAME).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {})))));
});
self.addEventListener('activate', (event) => {
    event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    // Bulut (Firebase) isteklerini asla önbelleğe alma
    if (url.origin !== self.location.origin) return;
    // Her açılışta sunucudan en güncel sürüm istenir; internet yavaşsa 3,5 sn sonra önbellekteki sürüm açılır
    const network = fetch(req.mode === 'navigate' ? new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : new Request(req, { cache: 'no-cache' })).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {}); }
        return res;
    });
    event.waitUntil(network.catch(() => {}));
    const fromCache = () => caches.match(req).then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
    event.respondWith(new Promise((resolve) => {
        let done = false;
        const finish = (r) => { if (!done && r) { done = true; resolve(r); } };
        const timer = setTimeout(() => { fromCache().then((r) => { if (r) finish(r); }); }, NET_TIMEOUT_MS);
        network.then((res) => { clearTimeout(timer); finish(res); }).catch(() => {
            clearTimeout(timer);
            fromCache().then((r) => { if (!done) { done = true; resolve(r || Response.error()); } });
        });
    }));
});
