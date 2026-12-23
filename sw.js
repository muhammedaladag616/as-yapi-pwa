// AS YAPI MARKET - Çevrimdışı çalışma için service worker
// Güncelleme yaptığınızda aşağıdaki sürüm numarasını artırın.
const CACHE_NAME = 'as-yapi-pwa-2027-4-16';
const CORE = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE).catch(() => {})));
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
    event.respondWith(
        // Her açılışta sunucudan en güncel sürüm istenir (tarayıcının 10 dakikalık önbelleği atlanır)
        fetch(req.mode === 'navigate' ? new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : new Request(req, { cache: 'no-cache' })).then((res) => {
            if (res && res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {}); }
            return res;
        }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
});
