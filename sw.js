// Modèle du service worker : la version et la liste des fichiers sont remplies à la construction.
const PREFIX = 'resolutions-2027-', CACHE = PREFIX + '6a79e1e8d1e9', FILES = ["./apple-touch-icon.png","./assets/cloud-DIpyVlY2.js","./assets/drag-measure-DqEiqdO7.js","./assets/figtree-latin-ext-wght-normal-BIPWKNyR.woff2","./assets/figtree-latin-wght-normal-BotCrtXF.woff2","./assets/index-ByYZ9bGh.js","./assets/index-soPjddn9.css","./assets/layout-fetched-BD61Oq6n.js","./assets/measure-CWH18eiw.js","./icone-192.png","./icone-512.png","./icone-pleine-512.png","./","./manifest.webmanifest"]

// Tout est gardé d'un bloc : si un fichier manque, l'ancienne version reste en place.
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())))
// La nouvelle version attend l'accord de la page, pour ne pas la changer en cours d'usage.
self.addEventListener('message', e => { if (e.data === 'remplacer') self.skipWaiting() })
self.addEventListener('fetch', e => {
  const { request } = e, url = new URL(request.url)
  if (request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true })) ?? fetch(request)))
})
