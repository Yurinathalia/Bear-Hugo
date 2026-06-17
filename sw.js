const CACHE_NAME = "bear-v1";
const ARCHIVOS = [
    "./index.html",
    "./style/style.css",
    "./js/app.js",
    "./manifest.json"
];

self.addEventListener("install", e => {
    e.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(ARCHIVOS))
    );
    self.skipWaiting();
});

self.addEventListener("activate", e => {
    e.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener("fetch", e => {
    if (!e.request.url.startsWith("http")) return;

    if (e.request.url.includes("chrome-extension")) return;

    e.respondWith(
        fetch(e.request)
            .then(respuesta => {
                if (!respuesta || respuesta.status !== 200 || respuesta.type === "opaque") {
                    return respuesta;
                }
                const copia = respuesta.clone();
                caches.open(CACHE_NAME).then(cache => cache.put(e.request, copia));
                return respuesta;
            })
            .catch(() => caches.match(e.request))
    );
});