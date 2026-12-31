// Service worker to cache Fyrax files so it can install on mobile
<<<<<<< HEAD
const CACHE_NAME = "fyrax-pwa-v51";
=======
const CACHE_NAME = "fyrax-pwa-v47";
>>>>>>> parent of 6007c70 (update)
const APP_SHELL = [
  "./",
  "./index.html",
  "./register.html",
  "./dashboard.html",
  "./readings.html",
  "./alerts.html",
  "./devices.html",
  "./settings.html",
  "./admin.html",
  "./css/style.css",
  "./js/app.js",
  "./manifest.json",
  "./icons/logo-mark.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});

// Open alerts page when a Fyrax notification is tapped
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "./alerts.html";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes("alerts.html") && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
