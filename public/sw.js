const CACHE_NAME = 'aaa-offline-v2';
const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/icons/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/fonts/cairo-arabic-600.woff2",
  "/fonts/cairo-arabic-700.woff2",
  "/fonts/cairo-arabic-800.woff2",
  "/fonts/cairo-latin-600.woff2",
  "/fonts/cairo-latin-700.woff2",
  "/fonts/cairo-latin-800.woff2",
  "/fonts/noto-naskh-arabic-arabic-600.woff2",
  "/fonts/noto-naskh-arabic-arabic-700.woff2",
  "/fonts/noto-naskh-arabic-latin-600.woff2",
  "/fonts/noto-naskh-arabic-latin-700.woff2",
  "/audio/letters/alif.mp3",
  "/audio/letters/ayn.mp3",
  "/audio/letters/baa.mp3",
  "/audio/letters/daad.mp3",
  "/audio/letters/daal.mp3",
  "/audio/letters/dhaa2.mp3",
  "/audio/letters/dhaal.mp3",
  "/audio/letters/faa.mp3",
  "/audio/letters/ghayn.mp3",
  "/audio/letters/haa.mp3",
  "/audio/letters/haa2.mp3",
  "/audio/letters/jeem.mp3",
  "/audio/letters/kaaf.mp3",
  "/audio/letters/khaa.mp3",
  "/audio/letters/laam.mp3",
  "/audio/letters/meem.mp3",
  "/audio/letters/noon.mp3",
  "/audio/letters/qaaf.mp3",
  "/audio/letters/raa.mp3",
  "/audio/letters/saad.mp3",
  "/audio/letters/seen.mp3",
  "/audio/letters/sheen.mp3",
  "/audio/letters/taa.mp3",
  "/audio/letters/taa2.mp3",
  "/audio/letters/thaa.mp3",
  "/audio/letters/waaw.mp3",
  "/audio/letters/yaa.mp3",
  "/audio/letters/zay.mp3",
  "/audio/phonetics/alif.mp3",
  "/audio/phonetics/ayn.mp3",
  "/audio/phonetics/baa.mp3",
  "/audio/phonetics/daad.mp3",
  "/audio/phonetics/daal.mp3",
  "/audio/phonetics/dhaa2.mp3",
  "/audio/phonetics/dhaal.mp3",
  "/audio/phonetics/faa.mp3",
  "/audio/phonetics/ghayn.mp3",
  "/audio/phonetics/haa.mp3",
  "/audio/phonetics/haa2.mp3",
  "/audio/phonetics/jeem.mp3",
  "/audio/phonetics/kaaf.mp3",
  "/audio/phonetics/khaa.mp3",
  "/audio/phonetics/laam.mp3",
  "/audio/phonetics/meem.mp3",
  "/audio/phonetics/noon.mp3",
  "/audio/phonetics/qaaf.mp3",
  "/audio/phonetics/raa.mp3",
  "/audio/phonetics/saad.mp3",
  "/audio/phonetics/seen.mp3",
  "/audio/phonetics/sheen.mp3",
  "/audio/phonetics/taa.mp3",
  "/audio/phonetics/taa2.mp3",
  "/audio/phonetics/thaa.mp3",
  "/audio/phonetics/waaw.mp3",
  "/audio/phonetics/yaa.mp3",
  "/audio/phonetics/zay.mp3",
  "/audio/words/asad.mp3",
  "/audio/words/bab.mp3",
  "/audio/words/bahr.mp3",
  "/audio/words/bayt.mp3",
  "/audio/words/dar.mp3",
  "/audio/words/dharf.mp3",
  "/audio/words/dhiib.mp3",
  "/audio/words/difda.mp3",
  "/audio/words/dub.mp3",
  "/audio/words/farasha.mp3",
  "/audio/words/ghayma.mp3",
  "/audio/words/hilal.mp3",
  "/audio/words/hisan.mp3",
  "/audio/words/inab.mp3",
  "/audio/words/jabal.mp3",
  "/audio/words/jamal.mp3",
  "/audio/words/kharouf.mp3",
  "/audio/words/kitab.mp3",
  "/audio/words/laymoun.mp3",
  "/audio/words/mawz.mp3",
  "/audio/words/nahr.mp3",
  "/audio/words/najma.mp3",
  "/audio/words/qamar.mp3",
  "/audio/words/rumman.mp3",
  "/audio/words/samaka.mp3",
  "/audio/words/saroukh.mp3",
  "/audio/words/shams.mp3",
  "/audio/words/taira.mp3",
  "/audio/words/tamr.mp3",
  "/audio/words/thalab.mp3",
  "/audio/words/tuffah.mp3",
  "/audio/words/warda.mp3",
  "/audio/words/yad.mp3",
  "/audio/words/zarafa.mp3",
  "/audio/instructions/inst_assemble.mp3",
  "/audio/instructions/inst_balloons.mp3",
  "/audio/instructions/inst_catcher.mp3",
  "/audio/instructions/inst_classify.mp3",
  "/audio/instructions/inst_dots.mp3",
  "/audio/instructions/inst_finale.mp3",
  "/audio/instructions/inst_flying.mp3",
  "/audio/instructions/inst_listen.mp3",
  "/audio/instructions/inst_memory.mp3",
  "/audio/instructions/inst_nonconnect.mp3",
  "/audio/instructions/inst_picture.mp3",
  "/audio/instructions/inst_positional.mp3",
  "/audio/instructions/inst_search.mp3",
  "/audio/instructions/inst_spot.mp3",
  "/audio/instructions/inst_train.mp3",
  "/audio/instructions/inst_wordbuilder.mp3",
  "/audio/feedback/excellent.mp3",
  "/audio/feedback/graduation.mp3",
  "/audio/feedback/great.mp3",
  "/audio/feedback/hero.mp3",
  "/audio/feedback/hint.mp3",
  "/audio/feedback/try_again.mp3",
  "/audio/feedback/welcome.mp3"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html'));
    })
  );
});
