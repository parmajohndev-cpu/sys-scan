// Service Worker: rewrite _expo/ URLs to static/ to bypass GitHub Pages CDN cache
var CACHE_NAME = 'sys-scan-v1';
var ENTRY_HASH = 'entry-4945e4602fcda75ab99347c852b0cc34.js';

self.addEventListener('install', function(event) {
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', function(event) {
  var url = event.request.url;
  
  // Rewrite _expo/static/js/ paths to static/js/
  if (url.includes('/_expo/static/js/')) {
    var rewritten = url.replace('/_expo/static/js/', '/static/js/');
    event.respondWith(fetch(rewritten, {
      mode: 'cors',
      credentials: 'omit'
    }));
    return;
  }
  
  // Rewrite _expo/assets paths to assets/
  if (url.includes('/_expo/assets/') || url.includes('/assets/node_modules/')) {
    var assetsRewritten = url.replace('/_expo/assets/', '/assets/');
    assetsRewritten = assetsRewritten.replace('/assets/node_modules/', '/assets/node_modules/');
    event.respondWith(fetch(assetsRewritten, {
      mode: 'cors',
      credentials: 'omit'
    }));
    return;
  }
  
  // Pass through everything else
  event.respondWith(fetch(event.request));
});
