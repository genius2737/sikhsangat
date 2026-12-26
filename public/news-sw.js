// Sangat Saathi alerts on the web: new stories (feat_news_alerts), today's Hukamnama (feat_hukamnama_alert) and calendar
// reminders (feat_reminders_fix). Registered only when someone turns one on. The server sends each at its time
// (backend/alerts.js, backend/remindpush.js), so they come with the page closed; a reminder carries the same tag the open page
// uses, so it never shows twice. A tap opens the app's own screen for it: the story, News, the Hukamnama or the Calendar (the
// website cannot show a paper's page inside the app, so a story opens on our own card; 20 Dec 2026).
// The dashboard uses this file too, for "Send a test to this browser" (/admin/alert-sw.js).
const KINDS = { 'sangat-saathi-news': '/news', 'sangat-saathi-hukamnama': '/hukamnama', 'sangat-saathi-reminder': '/calendar' };
const PATH = /^\/[a-z-]{1,40}(\?id=[a-zA-Z0-9-]{1,40})?$/;

self.addEventListener('push', (event) => {
  let d = {};
  try { d = (event.data && event.data.json()) || {}; } catch (e) { d = {}; }
  const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
  const path = typeof d.path === 'string' && PATH.test(d.path) ? d.path : KINDS[d.kind] || '/';
  event.waitUntil(self.registration.showNotification(text(d.title, 80) || 'Sangat Saathi', { body: text(d.body, 300), data: { path }, tag: text(d.tag, 80) || String(d.kind || 'sangat-saathi') }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const target = new URL(typeof data.path === 'string' && PATH.test(data.path) ? data.path : '/', self.location.origin).href;
  // An open Sangat Saathi tab is brought forward and moved there; else a new one opens.
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => c.url.startsWith(self.registration.scope));
    if (open) return open.focus().then((c) => (c && c.navigate ? c.navigate(target) : c)).catch(() => self.clients.openWindow(target));
    return self.clients.openWindow(target);
  }));
});
