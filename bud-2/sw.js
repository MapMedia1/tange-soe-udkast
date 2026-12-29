// Uden net: programmet, kortet og det praktiske ligger på telefonen, når siden har været åbnet én gang. Med net hentes altid det nyeste.
const C = 'tange-soe-3', FAST = ['index.html', 'program.html', 'praktisk.html', 'billetter.html', 'stil.css', 'side.js', 'drift.js', 'festival.js', 'fase.js', 'skrift/georama.woff2', 'skrift/figtree.woff2', 'img/korn.png', '../faelles/img/logo/logo-hvid.svg', '../faelles/kort/tskort.js', '../faelles/kort/kort.svg', '../faelles/kort/punkter.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => Promise.allSettled(FAST.map(f => c.add(f)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || /\.mp4$|ts-drift|\/styring\//.test(u.pathname)) return;
  const fra = () => caches.match(r, { ignoreSearch: true }), hent = fetch(r).then(s => { if (s.ok) { const k = s.clone(); caches.open(C).then(c => c.put(u.origin + u.pathname, k)); } return s; });
  if (/\.(webp|jpg|png|svg|woff2)$/.test(u.pathname)) e.respondWith(fra().then(g => { if (g) { hent.catch(() => {}); return g; } return hent; }));
  else e.respondWith(hent.catch(() => fra().then(g => g || (r.mode === 'navigate' ? caches.match('program.html') : Response.error())))); });
