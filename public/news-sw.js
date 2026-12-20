// Sangat Saathi news alerts on the web (feat_news_alerts). Registered only when someone turns alerts on.
// Shows the alert the server sent (a paper's own headline and name); a tap opens the app's News screen, where the
// headline's own row shows the story card (the website cannot show a paper's page inside the app; 20 Dec 2026).
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = {}; }
  const title = typeof d.title === 'string' && d.title ? d.title.slice(0, 80) : 'Sangat Saathi';
  const body = typeof d.body === 'string' ? d.body.slice(0, 300) : '';
  const url = typeof d.url === 'string' && d.url.startsWith('https://') ? d.url : '';
  event.waitUntil(self.registration.showNotification(title, { body, data: { url }, tag: url || 'sangat-saathi-news' }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data && event.notification.data.url;
  if (typeof url === 'string' && url.startsWith('https://')) event.waitUntil(self.clients.openWindow(new URL('news', self.registration.scope).href));
});
