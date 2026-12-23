const CACHE_NAME = 'lernapp-v25';
const scope = new URL(self.registration.scope);
const indexUrl = new URL('index.html', scope);
const subjectsUrl = new URL('subjects/', scope).href;

// Keep this list in step with index.html and bump the cache version for app releases.
const coreUrls = new Set([
    'index.html',
    'manifest.json',
    'js/registry.js',
    'js/loader.js',
    'js/state.js',
    'js/a11y.js',
    'js/minecraft.js',
    'js/export.js',
    'js/confetti.js',
    'js/badges.js',
    'js/quiz.js',
    'js/ui.js',
    'app.js'
].map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        await cache.addAll([...coreUrls].map(url => new Request(url, { cache: 'reload' })));
        // An open tab must not keep serving the previous app shell after an update.
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        const oldCaches = keys.filter(key => key.startsWith('lernapp-v') && key !== CACHE_NAME);
        // Keep previously downloaded quiz data available after upgrading offline.
        const currentCache = await caches.open(CACHE_NAME);
        for (const key of oldCaches) {
            const oldCache = await caches.open(key);
            const requests = await oldCache.keys();
            await Promise.all(requests.filter(request => request.url.startsWith(subjectsUrl))
                .map(async request => {
                    if (!(await currentCache.match(request))) {
                        const response = await oldCache.match(request);
                        if (response) await currentCache.put(request, response);
                    }
                }));
            await caches.delete(key);
        }
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);
    if (url.origin !== scope.origin) return;

    if (event.request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === indexUrl.pathname)) {
        event.respondWith(caches.open(CACHE_NAME).then(async cache => (await cache.match(indexUrl.href)) || fetch(event.request)));
    } else if (coreUrls.has(url.href)) {
        event.respondWith(caches.open(CACHE_NAME).then(async cache => (await cache.match(url.href)) || fetch(event.request)));
    } else if (url.href.startsWith(subjectsUrl)) {
        event.respondWith((async () => {
            const cache = await caches.open(CACHE_NAME);
            const cached = await cache.match(event.request);
            const networkUpdate = fetch(event.request)
                .then(async response => {
                    if (response.ok) {
                        await cache.put(event.request, response.clone()).catch(error => console.warn('LernApp: Quizdaten konnten nicht gecacht werden.', error));
                    }
                    return response;
                })
                .catch(error => {
                    if (cached) return cached;
                    throw error;
                });
            if (cached) {
                event.waitUntil(networkUpdate.catch(() => {}));
                return cached;
            }
            return networkUpdate;
        })());
    }
});
