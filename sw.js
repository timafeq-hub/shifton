/* =====================================
   ShiftOn FandomFest 2025 - Service Worker
   PWA capabilities with caching and offline support
   ===================================== */

const CACHE_NAME = 'shifton-fest-v1.0.0';
const STATIC_CACHE = 'shifton-static-v1';
const DYNAMIC_CACHE = 'shifton-dynamic-v1';
const API_CACHE = 'shifton-api-v1';

// Assets to cache immediately
const STATIC_ASSETS = [
  '/',
  '/about',
  '/program',
  '/faq',
  '/styles/main.css',
  '/styles/components.css',
  '/styles/animations.css',
  '/js/main.js',
  '/js/gallery.js',
  '/js/maps.js',
  '/js/social.js',
  '/images/logo.svg',
  '/images/hero/bg.webp',
  '/images/hero/bg.jpg',
  '/manifest.json',
  '/favicon-32x32.png',
  '/favicon-16x16.png'
];

// API routes to cache
const API_ROUTES = [
  '/api/health',
  '/api/countdown',
  '/api/program'
];

// Cache duration in seconds
const CACHE_DURATION = {
  static: 7 * 24 * 60 * 60, // 7 days
  dynamic: 24 * 60 * 60,    // 1 day
  api: 5 * 60               // 5 minutes
};

// Install event - cache static assets
self.addEventListener('install', event => {
  console.log('🔧 Service Worker installing...');
  
  event.waitUntil(
    Promise.all([
      // Cache static assets
      caches.open(STATIC_CACHE).then(cache => {
        console.log('📦 Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      }),
      // Skip waiting to activate immediately
      self.skipWaiting()
    ])
  );
});

// Activate event - cleanup old caches
self.addEventListener('activate', event => {
  console.log('✅ Service Worker activating...');
  
  event.waitUntil(
    Promise.all([
      // Clean up old caches
      caches.keys().then(cacheNames => {
        return Promise.all(
          cacheNames
            .filter(cacheName => 
              cacheName.startsWith('shifton-') && 
              ![STATIC_CACHE, DYNAMIC_CACHE, API_CACHE].includes(cacheName)
            )
            .map(cacheName => {
              console.log('🗑️ Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            })
        );
      }),
      // Claim all clients
      self.clients.claim()
    ])
  );
});

// Fetch event - handle requests
self.addEventListener('fetch', event => {
  const { request } = event;
  const { url, method } = request;
  
  // Only handle GET requests
  if (method !== 'GET') return;
  
  // Handle different types of requests
  if (url.includes('/api/')) {
    event.respondWith(handleAPIRequest(request));
  } else if (url.includes('.css') || url.includes('.js') || url.includes('.svg') || url.includes('.png') || url.includes('.jpg') || url.includes('.webp')) {
    event.respondWith(handleStaticAsset(request));
  } else {
    event.respondWith(handlePageRequest(request));
  }
});

// Handle API requests with network-first strategy
async function handleAPIRequest(request) {
  const cache = await caches.open(API_CACHE);
  
  try {
    // Try network first
    const response = await fetch(request);
    
    if (response.ok) {
      // Cache successful responses with TTL
      const responseClone = response.clone();
      const cacheKey = getCacheKey(request.url, CACHE_DURATION.api);
      await cache.put(cacheKey, responseClone);
    }
    
    return response;
  } catch (error) {
    console.log('🌐 Network failed, checking cache for:', request.url);
    
    // Fallback to cache
    const cachedResponse = await getCachedResponse(cache, request.url, CACHE_DURATION.api);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline fallback for specific API routes
    return getOfflineFallback(request.url);
  }
}

// Handle static assets with cache-first strategy
async function handleStaticAsset(request) {
  const cache = await caches.open(STATIC_CACHE);
  
  // Try cache first
  const cachedResponse = await cache.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    // Fetch from network and cache
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    console.log('📦 Failed to load asset:', request.url);
    
    // Return placeholder for images
    if (request.url.includes('.jpg') || request.url.includes('.png') || request.url.includes('.webp')) {
      return new Response(
        '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#0D0B0A"/><text x="200" y="150" text-anchor="middle" fill="#C72C48" font-family="Arial" font-size="16">Изображение недоступно</text></svg>',
        { headers: { 'Content-Type': 'image/svg+xml' } }
      );
    }
    
    throw error;
  }
}

// Handle page requests with network-first strategy
async function handlePageRequest(request) {
  const cache = await caches.open(DYNAMIC_CACHE);
  
  try {
    // Try network first
    const response = await fetch(request);
    
    if (response.ok) {
      // Cache successful HTML responses
      if (response.headers.get('Content-Type')?.includes('text/html')) {
        await cache.put(request, response.clone());
      }
    }
    
    return response;
  } catch (error) {
    console.log('🌐 Network failed, checking cache for:', request.url);
    
    // Try cache
    const cachedResponse = await cache.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline page for HTML requests
    if (request.headers.get('Accept')?.includes('text/html')) {
      return getOfflinePage();
    }
    
    throw error;
  }
}

// Generate cache key with TTL
function getCacheKey(url, ttl) {
  const expiry = Date.now() + (ttl * 1000);
  return `${url}?sw_ttl=${expiry}`;
}

// Get cached response if not expired
async function getCachedResponse(cache, url, ttl) {
  const keys = await cache.keys();
  
  for (const key of keys) {
    if (key.url.includes(url)) {
      const ttlMatch = key.url.match(/sw_ttl=(\d+)/);
      if (ttlMatch) {
        const expiry = parseInt(ttlMatch[1]);
        if (Date.now() < expiry) {
          return cache.match(key);
        } else {
          // Delete expired cache
          await cache.delete(key);
        }
      }
    }
  }
  
  return null;
}

// Offline fallbacks
function getOfflineFallback(apiUrl) {
  if (apiUrl.includes('/api/countdown')) {
    return new Response(JSON.stringify({
      days: '--',
      hours: '--',
      minutes: '--',
      seconds: '--',
      offline: true
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  if (apiUrl.includes('/api/program')) {
    return new Response(JSON.stringify({
      events: [],
      message: 'Программа недоступна в офлайн режиме',
      offline: true
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  return new Response(JSON.stringify({
    error: 'Сервис недоступен в офлайн режиме',
    offline: true
  }), {
    status: 503,
    headers: { 'Content-Type': 'application/json' }
  });
}

// Offline page
function getOfflinePage() {
  return new Response(`
    <!DOCTYPE html>
    <html lang="ru">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Офлайн - ShiftOn FandomFest 2025</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: linear-gradient(135deg, #0D0B0A, #1a1918);
          color: #FFFFFF;
          margin: 0;
          padding: 0;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .offline-container {
          text-align: center;
          padding: 2rem;
          max-width: 600px;
        }
        .offline-icon {
          width: 120px;
          height: 120px;
          margin: 0 auto 2rem;
          background: #C72C48;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3rem;
        }
        h1 {
          color: #C72C48;
          margin-bottom: 1rem;
          font-size: 2.5rem;
        }
        p {
          font-size: 1.25rem;
          line-height: 1.6;
          margin-bottom: 2rem;
          color: #CCCCCC;
        }
        .retry-btn {
          background: linear-gradient(135deg, #C72C48, #D4AF37);
          color: white;
          border: none;
          padding: 1rem 2rem;
          font-size: 1.1rem;
          border-radius: 50px;
          cursor: pointer;
          transition: transform 0.2s ease;
        }
        .retry-btn:hover {
          transform: translateY(-2px);
        }
        .offline-features {
          margin-top: 3rem;
          text-align: left;
        }
        .offline-features h3 {
          color: #D4AF37;
          margin-bottom: 1rem;
        }
        .offline-features ul {
          list-style: none;
          padding: 0;
        }
        .offline-features li {
          padding: 0.5rem 0;
          padding-left: 2rem;
          position: relative;
        }
        .offline-features li::before {
          content: '✓';
          position: absolute;
          left: 0;
          color: #D4AF37;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="offline-container">
        <div class="offline-icon">🌙</div>
        <h1>Офлайн режим</h1>
        <p>Вы находитесь в офлайн режиме. Некоторые функции сайта недоступны без подключения к интернету.</p>
        
        <button class="retry-btn" onclick="window.location.reload()">
          Попробовать снова
        </button>
        
        <div class="offline-features">
          <h3>Доступно офлайн:</h3>
          <ul>
            <li>Основная информация о фестивале</li>
            <li>Программа мероприятий (кэшированная)</li>
            <li>Часто задаваемые вопросы</li>
            <li>Контактная информация</li>
          </ul>
        </div>
      </div>
      
      <script>
        // Auto-retry when back online
        window.addEventListener('online', () => {
          window.location.reload();
        });
        
        // Show connection status
        if (!navigator.onLine) {
          document.body.style.borderTop = '4px solid #C72C48';
        }
      </script>
    </body>
    </html>
  `, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' }
  });
}

// Background sync for form submissions
self.addEventListener('sync', event => {
  if (event.tag === 'contact-form') {
    event.waitUntil(syncContactForms());
  }
  
  if (event.tag === 'defile-registration') {
    event.waitUntil(syncDefileRegistrations());
  }
});

// Sync contact forms
async function syncContactForms() {
  console.log('📤 Syncing contact forms...');
  
  try {
    const cache = await caches.open('shifton-sync');
    const requests = await cache.keys();
    
    for (const request of requests) {
      if (request.url.includes('contact-form-')) {
        const response = await cache.match(request);
        const formData = await response.json();
        
        // Try to submit
        const result = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        if (result.ok) {
          await cache.delete(request);
          console.log('✅ Contact form synced successfully');
        }
      }
    }
  } catch (error) {
    console.error('❌ Failed to sync contact forms:', error);
  }
}

// Sync defile registrations
async function syncDefileRegistrations() {
  console.log('📤 Syncing defile registrations...');
  
  try {
    const cache = await caches.open('shifton-sync');
    const requests = await cache.keys();
    
    for (const request of requests) {
      if (request.url.includes('defile-registration-')) {
        const response = await cache.match(request);
        const formData = await response.json();
        
        // Try to submit
        const result = await fetch('/api/defile/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        if (result.ok) {
          await cache.delete(request);
          console.log('✅ Defile registration synced successfully');
        }
      }
    }
  } catch (error) {
    console.error('❌ Failed to sync defile registrations:', error);
  }
}

// Push notifications
self.addEventListener('push', event => {
  console.log('📱 Push notification received');
  
  const options = {
    body: 'У вас новое уведомление от ShiftOn FandomFest 2025',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [200, 100, 200],
    tag: 'shifton-notification',
    data: {
      url: '/'
    },
    actions: [
      {
        action: 'open',
        title: 'Открыть',
        icon: '/icons/open-24x24.png'
      },
      {
        action: 'close',
        title: 'Закрыть',
        icon: '/icons/close-24x24.png'
      }
    ]
  };
  
  if (event.data) {
    const payload = event.data.json();
    options.body = payload.body || options.body;
    options.data.url = payload.url || options.data.url;
  }
  
  event.waitUntil(
    self.registration.showNotification('ShiftOn FandomFest 2025', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', event => {
  console.log('📱 Notification clicked');
  
  event.notification.close();
  
  if (event.action === 'close') {
    return;
  }
  
  const url = event.notification.data?.url || '/';
  
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(clientList => {
      // Check if app is already open
      for (const client of clientList) {
        if (client.url === url && 'focus' in client) {
          return client.focus();
        }
      }
      
      // Open new window if app is not open
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});

// Message handler for manual cache updates
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data?.type === 'CACHE_URLS') {
    event.waitUntil(
      caches.open(DYNAMIC_CACHE).then(cache => {
        return cache.addAll(event.data.urls);
      })
    );
  }
  
  if (event.data?.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.keys().then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => caches.delete(cacheName))
        );
      })
    );
  }
});

console.log('🎭 ShiftOn FandomFest 2025 Service Worker loaded!');