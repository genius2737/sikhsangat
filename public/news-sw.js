// Sangat Saathi news alerts on the web (feat_news_alerts). Registered only when someone turns alerts on.
// Shows the alert the server sent (a paper's own headline and name); a tap opens the app's News screen, where the
// headline's own row shows the story card (the website cannot show a paper's page inside the app; 20 Dec 2026).
// Calendar reminders (feat_reminders_fix) come the same way, sent by the server at their time (backend/remindpush.js):
// they carry the same tag the open page uses, so a reminder never shows twice, and a tap opens the Calendar.
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = {}; }
  const reminder = d.kind === 'sangat-saathi-reminder';
  const title = typeof d.title === 'string' && d.title ? d.title.slice(0, 80) : 'Sangat Saathi';
  const body = typeof d.body === 'string' ? d.body.slice(0, 300) : '';
  const url = !reminder && typeof d.url === 'string' && d.url.startsWith('https://') ? d.url : '';
  const path = reminder && typeof d.path === 'string' && /^\/[a-z-]{1,40}$/.test(d.path) ? d.path : '';
  const tag = reminder ? (typeof d.tag === 'string' && d.tag ? d.tag.slice(0, 80) : 'sangat-saathi-reminder') : url || 'sangat-saathi-news';
  event.waitUntil(self.registration.showNotification(title, { body, data: { url, path }, tag }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const url = data.url;
  if (typeof data.path === 'string' && /^\/[a-z-]{1,40}$/.test(data.path)) {
    const target = new URL(data.path.slice(1), self.registration.scope).href;
    // An open Sangat Saathi tab is brought forward and moved there; else a new one opens.
    event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const open = list.find((c) => c.url.startsWith(self.registration.scope));
      if (open) return open.focus().then((c) => (c && c.navigate ? c.navigate(target) : c)).catch(() => self.clients.openWindow(target));
      return self.clients.openWindow(target);
    }));
    return;
  }
  if (typeof url === 'string' && url.startsWith('https://')) event.waitUntil(self.clients.openWindow(new URL('news', self.registration.scope).href));
});
