const CACHE_NAME = 'vocab-cache-v4';
const urlsToCache = [
  '.',
  './index.html',
  './index.tsx',
  './App.tsx',
  './hooks/useLocalStorage.ts',
  './components/AddWordForm.tsx',
  './components/EditWordModal.tsx',
  './components/Flashcard.tsx',
  './components/Header.tsx',
  './components/Quiz.tsx',
  './components/WordList.tsx',
  './components/icons/Icons.tsx',
  'https://cdn.tailwindcss.com',
  // Babel for in-browser transpilation
  'https://unpkg.com/@babel/standalone/babel.min.js',
  // URLs from importmap and their resolved dependencies
  'https://esm.sh/react@^19.1.1',
  'https://esm.sh/react-dom@^19.1.1/client',
  'https://esm.sh/react@^19.1.1/jsx-runtime',
  // PWA files
  './manifest.json',
  './icons/icon-192x192.png',
  './icons/icon-512x512.png',
  // Google Fonts
  'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&family=Noto+Sans+KR:wght@400;700&display=swap'
];

self.addEventListener('install', event => {
  // Perform install steps
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        // Use { cache: 'reload' } to ensure we fetch the latest version from the network,
        // especially for external resources which might have their own caching policies.
        const requests = urlsToCache.map(url => new Request(url, { cache: 'reload' }));
        return cache.addAll(requests);
      })
  );
});

self.addEventListener('fetch', event => {
  // We only want to cache GET requests.
  if (event.request.method !== 'GET') {
    return;
  }
  
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        const fetchRequest = event.request.clone();

        return fetch(fetchRequest).then(
          response => {
            // Check if we received a valid response
            if (!response || response.status !== 200 || (response.type !== 'basic' && response.type !== 'cors')) {
              return response;
            }
            
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        );
      })
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});