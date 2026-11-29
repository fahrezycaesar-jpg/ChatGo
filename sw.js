/* ChatGo Web Push service worker. Place this file at the web root beside index.html. */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyAt3cwXZtgkeiD0B3yJy1DOXKtlte1oiIM',
  authDomain: 'chatgo-f4a66.firebaseapp.com',
  projectId: 'chatgo-f4a66',
  storageBucket: 'chatgo-f4a66.firebasestorage.app',
  messagingSenderId: '539633388986',
  appId: '1:539633388986:web:7517fa6642057a05a92183'
});

const messaging = firebase.messaging();
messaging.onBackgroundMessage((payload) => {
  const data = payload.data || {};
  const title = data.title || payload.notification?.title || 'ChatGo';
  const options = {
    body: data.body || payload.notification?.body || 'Ada aktivitas baru',
    icon: 'https://ui-avatars.com/api/?name=ChatGo&background=0fa585&color=fff',
    badge: 'https://ui-avatars.com/api/?name=C&background=0fa585&color=fff',
    tag: `${data.kind || 'message'}-${data.chatId || data.statusId || 'general'}`,
    renotify: true,
    data: { chatId: data.chatId || '', kind: data.kind || 'message', url: self.location.origin }
  };
  return self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const target = new URL(data.url || self.location.origin, self.location.origin);
  if (data.chatId) target.searchParams.set('openChat', data.chatId);
  if (data.kind === 'status-like') target.searchParams.set('openStatuses', '1');
  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) {
        await client.focus();
        if (data.chatId) client.postMessage({ type: 'CHATGO_OPEN_CHAT', chatId: data.chatId });
        else if (data.kind === 'status-like') client.postMessage({ type: 'CHATGO_OPEN_STATUSES' });
        return;
      }
    }
    return clients.openWindow(target.href);
  })());
});
