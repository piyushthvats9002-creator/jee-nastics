self.addEventListener('push', function (event) {
  if (!event.data) return;
  let data = {};
  try {
    data = event.data.json();
  } catch {
    data = { title: 'JEEnastics Reminder', body: event.data.text() };
  }
  const title = data.title || 'JEEnastics Revision Reminder';
  const options = {
    body: data.body || 'You have scheduled JEE revisions waiting for you.',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    data: { url: data.url || '/revisions' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/dashboard';
  event.waitUntil(clients.openWindow(targetUrl));
});
