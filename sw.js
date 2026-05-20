// === EL MÉTODO · SERVICE WORKER ===
// Versión: incrementar cada vez que se actualice el HTML
// Esto fuerza a los navegadores a refrescar el caché de los usuarios.
const VERSION = 'metodo-v1';
const CACHE_NAME = `metodo-${VERSION}`;

// Archivos que queremos disponibles offline (todo lo que necesita la app para funcionar)
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable.png',
  './apple-touch-icon.png',
  './favicon-32.png'
];

// === INSTALL ===
// Se ejecuta una vez cuando el SW se instala. Cacheamos los assets esenciales.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Cacheando archivos esenciales');
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting()) // Activa inmediatamente sin esperar a recargar
  );
});

// === ACTIVATE ===
// Limpia versiones antiguas del caché. Garantiza que solo queda la actual.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter(k => k.startsWith('metodo-') && k !== CACHE_NAME)
            .map(k => {
              console.log('[SW] Limpiando caché viejo:', k);
              return caches.delete(k);
            })
      );
    }).then(() => self.clients.claim()) // Toma control de las pestañas abiertas
  );
});

// === FETCH ===
// Estrategia "network-first, fallback to cache":
// 1) Intenta descargar de internet (para tener la versión más reciente)
// 2) Si falla (sin conexión), usa la copia del caché
self.addEventListener('fetch', (event) => {
  // Solo cacheamos requests GET (no POST/PUT/etc)
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Si llegamos hasta aquí, hay red. Guardamos en caché para próximas veces.
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => {
        // Sin internet → caché
        return caches.match(event.request).then(cached => {
          if (cached) return cached;
          // Si el recurso no está en caché y no hay red, devolver index.html (SPA fallback)
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
      })
  );
});

// === NOTIFICACIONES ===
// El service worker permite mostrar notificaciones aunque la app esté cerrada.
// La app principal puede pedirle al SW que muestre una notificación así:
//   navigator.serviceWorker.controller.postMessage({type:'NOTIFY', title:'...', body:'...'});
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'NOTIFY') {
    const { title, body, tag } = event.data;
    self.registration.showNotification(title, {
      body,
      tag: tag || 'el-metodo',
      icon: './icon-192.png',
      badge: './icon-192.png',
      vibrate: [200, 100, 200],
      data: { url: './' }
    });
  }
});

// Cuando el usuario pulsa una notificación → abrir la app
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((wins) => {
      // Si ya hay una pestaña abierta → enfocarla
      for (const w of wins) {
        if (w.url.includes('/index.html') || w.url.endsWith('/')) {
          return w.focus();
        }
      }
      // Si no → abrir nueva
      return self.clients.openWindow(event.notification.data.url || './');
    })
  );
});
