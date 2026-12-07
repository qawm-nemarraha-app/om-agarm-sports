/* ============================================================
   OM AGARM SPORTS — تطبيق المشاهدين
   Service worker: بيفتح أوفلاين ويوري آخر بيانات محفوظة.
   الستور بيتحدّث من الشبكة الأول، والحالة اللحظية (state.json)
   مش بتتكاش خالص — عشان النتيجة تفضل حقيقية مش قديمة.
   ============================================================ */
'use strict';

var VERSION = 'omag-viewer-v1.0.0';
var SHELL = VERSION + '-shell';
var DATA = VERSION + '-data';

var PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/css/tokens.css',
  './assets/css/fonts.css',
  './assets/css/viewer.css',
  './assets/js/data.js',
  './assets/js/render.js',
  './assets/js/app.js',
  './assets/data/store-snapshot.json',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/fonts/ReadexPro-400-ar.woff2',
  './assets/fonts/ReadexPro-400-lat.woff2',
  './assets/fonts/ReadexPro-600-ar.woff2',
  './assets/fonts/ReadexPro-600-lat.woff2',
  './assets/fonts/ReadexPro-700-ar.woff2',
  './assets/fonts/ReadexPro-700-lat.woff2',
  './assets/fonts/RobotoCondensed-400-lat.woff2',
  './assets/fonts/RobotoCondensed-700-lat.woff2'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(SHELL).then(function (c) {
      return c.addAll(PRECACHE).catch(function (err) {
        /* لو ملف واحد ناقص، منكملش التركيب بملفات ناقصة */
        console.warn('[sw] precache فشل:', err && err.message);
        return c.addAll(['./', './index.html']);
      });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== SHELL && k !== DATA) return caches.delete(k);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isStore(url) {
  return /\/data\/store-export\.json$/.test(url.pathname);
}
function isLiveState(url) {
  return /\/state\.json$/.test(url.pathname);
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }

  /* الحالة اللحظية: شبكة بس، مفيش كاش */
  if (isLiveState(url)) {
    e.respondWith(fetch(req).catch(function () {
      return new Response('{}', { status: 503, headers: { 'Content-Type': 'application/json' } });
    }));
    return;
  }

  /* الستور: الشبكة الأول، وبعدها آخر نسخة محفوظة */
  if (isStore(url)) {
    e.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(DATA).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          if (hit) return hit;
          return caches.match('./assets/data/store-snapshot.json');
        });
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  /* التنقل: الشبكة الأول ووقوع على index.html */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).catch(function () {
        return caches.match('./index.html').then(function (hit) {
          return hit || caches.match('./');
        });
      })
    );
    return;
  }

  /* الملفات: الكاش الأول */
  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(SHELL).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return new Response('', { status: 504, statusText: 'offline' });
      });
    })
  );
});

self.addEventListener('message', function (e) {
  if (e.data === 'skip-waiting') self.skipWaiting();
});
