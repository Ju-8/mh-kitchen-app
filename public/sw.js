self.addEventListener('push', function(event) {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'MH Kitchen';
  const options = {
    body: data.body || 'لديك إشعار جديد من المطبخ!',
    icon: '/logo.png',
    badge: '/logo.png',
    vibrate: [200, 100, 200], // يخلي التليفون يهتز
    data: { url: '/' } // عشان لما تدوس على الإشعار يفتح الموقع
  };
  
  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// عشان لما المستخدم يدوس على الإشعار يفتح الموقع
self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data.url)
  );
});