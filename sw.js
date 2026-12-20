// grift.rs once kept itself in a service worker's cache. It no longer does:
// this worker replaces the old one, empties its caches and removes itself.
self.addEventListener('install', function () {
  self.skipWaiting();
});
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) { return Promise.all(keys.map(function (key) { return caches.delete(key); })); })
      .then(function () { return self.registration.unregister(); })
  );
});
