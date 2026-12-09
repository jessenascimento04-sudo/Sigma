/* Service worker do SIGMA: guarda o site e as bibliotecas para uso offline.
   Ao publicar uma nova versão do index.html, aumente o número em VERSAO. */
const VERSAO = 'sigma-v9';

const ARQUIVOS_LOCAIS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png'
];

const ARQUIVOS_CDN = [
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/webfonts/fa-solid-900.woff2',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
];

// Hosts cujos arquivos podem ser guardados em cache (bibliotecas e fontes)
const HOSTS_CACHE = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSAO);
    await cache.addAll(ARQUIVOS_LOCAIS);
    await Promise.all(ARQUIVOS_CDN.map(async url => {
      try { const r = await fetch(url, { mode: 'cors' }); if (r.ok) await cache.put(url, r); } catch (e) { /* segue sem esse arquivo */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes.filter(n => n !== VERSAO).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Páginas: tenta a rede (versão mais nova) e cai para o cache se estiver offline
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const r = await fetch(req);
        const cache = await caches.open(VERSAO);
        cache.put('./index.html', r.clone());
        return r;
      } catch (e) {
        return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }

  // Arquivos do próprio site e bibliotecas: responde do cache e atualiza em segundo plano
  // Vídeos dos tutoriais: sempre da rede (são grandes e usam pedidos parciais)
  if (url.pathname.includes('/videos/')) return;

  const mesmoSite = url.origin === self.location.origin;
  if (!mesmoSite && !HOSTS_CACHE.includes(url.hostname)) return; // VLibras, servidor de IA etc.: só rede

  event.respondWith((async () => {
    const cache = await caches.open(VERSAO);
    const emCache = await cache.match(req);
    const daRede = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) cache.put(req, r.clone()); return r; }).catch(() => null);
    return emCache || (await daRede) || Response.error();
  })());
});
