/* ============================================================
   JasminLearna — service worker
   - Page navigations: network-first, falling back to the cache
     (and to the cached homepage when a page was never cached).
   - Same-origin CSS / JS / images / fonts and the Google Fonts
     files: cache-first, topped up from the network.
   - Everything else — above all every Supabase API / auth /
     realtime call — is NEVER intercepted or cached; it passes
     straight through to the network.
   All paths are resolved against the service worker's own
   scope, so this works under any base path (e.g. /jasminlearna/).
   ============================================================ */
"use strict";

var CACHE = "jl-v4";
var BASE = self.registration.scope; // absolute URL of the site root

var CORE = [
  "",
  "index.html",
  "lessons.html",
  "lesson.html",
  "classes.html",
  "chat.html",
  "settings.html",
  "category.html",
  "about.html",
  "contact.html",
  "manifest.webmanifest",
  "assets/css/style.css",
  "assets/js/config.js",
  "assets/js/data.js",
  "assets/js/app.js",
  "assets/js/anim.js",
  "assets/js/pwa.js",
  "assets/img/icon-192.png",
  "assets/img/icon-512.png",
  "assets/img/icon-maskable-512.png",
  "assets/img/hero-online-lesson.jpg",
  "assets/img/students-learning.jpg",
  "assets/img/english-classroom.jpg",
  "assets/img/online-tutoring.jpg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      /* add one by one so a single missing file cannot fail the install */
      return Promise.all(CORE.map(function (path) {
        return cache.add(BASE + path).catch(function () { /* optional asset */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function cacheFirst(request) {
  return caches.match(request, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(request).then(function (res) {
      if (res && (res.status === 200 || res.type === "opaque")) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
      }
      return res;
    });
  });
}

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  var url;
  try { url = new URL(request.url); } catch (e) { return; }

  /* Never intercept Supabase (REST, Auth, Realtime, Storage) or any
     other API traffic — live data must always come from the network. */
  if (url.hostname.indexOf("supabase.co") !== -1) return;

  /* Page navigations: network-first, cache as fallback. */
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(request, { ignoreSearch: true }).then(function (hit) {
          return hit || caches.match(BASE + "index.html");
        });
      })
    );
    return;
  }

  /* Same-origin static assets: cache-first. */
  if (url.origin === self.location.origin) {
    event.respondWith(cacheFirst(request));
    return;
  }

  /* Google Fonts stylesheets and font files: cache-first (opaque ok). */
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(cacheFirst(request));
    return;
  }

  /* Everything else (the Supabase JS CDN, Instagram, WhatsApp, …)
     passes through untouched. */
});
