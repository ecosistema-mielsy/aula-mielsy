/* MIELSY · service worker
   Red primero: siempre se intenta la versión más nueva; si no hay internet, se usa la última guardada.
   Nunca toca otros sitios (la central de pagos en script.google.com, PayPal, Recurrente, GitHub):
   el contenido de pago llega de la central y NO se guarda en el teléfono. */
var VERSION = 'mielsy-v1';
var BASICOS = ['/', '/index.html', '/aula.js', '/config.js', '/mudanza.js', '/pwa.js', '/logo-mielsy.webp', '/sin-conexion.html', '/manifest.webmanifest'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(BASICOS); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;   // otros sitios: sin tocar
  if (u.pathname === '/sw.js') return;
  e.respondWith(
    fetch(r).then(function (resp) {
      if (resp && resp.ok && resp.type === 'basic') { var copia = resp.clone(); caches.open(VERSION).then(function (c) { c.put(r, copia); }); }
      return resp;
    }).catch(function () {
      return caches.match(r, { ignoreSearch: r.mode === 'navigate' }).then(function (hit) {
        if (hit) return hit;
        if (r.mode === 'navigate') return caches.match('/sin-conexion.html');
        return Response.error();
      });
    })
  );
});
