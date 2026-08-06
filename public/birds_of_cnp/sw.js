const CACHE = 'birdbook-v1';
const ASSETS = [
    '/birds_of_cnp',
    '/birds_of_cnp/',
    '/birds_of_cnp/index.html',
    '/birds_of_cnp/style.css',
    '/birds_of_cnp/script.js',
    '/birds_of_cnp/birds_data.js',
    '/birds_of_cnp/manifest.json',
    '/birds_of_cnp/images/icon-512.png'
];

self.addEventListener('install', e => {
    e.waitUntil(
        caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    );
});

self.addEventListener('fetch', e => {
    const url = new URL(e.request.url);
    if (url.origin === location.origin) {
        e.respondWith(
            caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
                const clone = res.clone();
                caches.open(CACHE).then(c => c.put(e.request, clone));
                return res;
            }))
        );
    }
});
