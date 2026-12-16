'use strict';
// Supersede the old V11 cache-first worker only within the original game folder.
const legacy = '/dunhao-opening-demo/egg-island/';
const destination = new URL('/egg-island/', self.location.origin).href;
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.mode !== 'navigate' || req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin ||
      (url.pathname !== legacy && url.pathname !== legacy + 'index.html')) return;
  // Do not forward old version pins, tracking parameters or arbitrary targets.
  event.respondWith(Response.redirect(destination, 302));
});
