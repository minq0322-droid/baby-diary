// 2026-12-01 (작가): 푸시 알림 받기. vite.config 의 workbox.importScripts 로 서비스워커에 들어간다.
// 같은 장의 알림은 하나로 겹치고(tag), 앱 아이콘 숫자 배지는 쌓인 알림 수(카카오톡처럼).
/* eslint-env serviceworker */

async function updateBadge() {
  if (!self.navigator.setAppBadge) return;
  const shown = await self.registration.getNotifications();
  if (shown.length) await self.navigator.setAppBadge(shown.length);
  else await self.navigator.clearAppBadge();
}

self.addEventListener('push', (event) => {
  let message;
  try {
    message = event.data ? event.data.json() : null;
  } catch {
    message = null;
  }
  if (!message || !message.title) return;
  const scope = self.registration.scope;
  event.waitUntil(
    self.registration
      .showNotification(message.title, {
        body: message.body,
        tag: message.tag,
        renotify: true,
        icon: scope + 'icons/book-192.png',
        lang: 'ko',
        timestamp: Date.now(),
        data: { pageId: message.pageId, kind: message.kind },
      })
      .then(updateBadge),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const scope = self.registration.scope;
  const url = data.pageId
    ? scope + '?open=' + encodeURIComponent(data.pageId) + (data.kind === 'comment' ? '&comments=1' : '')
    : scope;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const open = windows.find((client) => client.url.startsWith(scope));
      if (open) {
        await open.focus();
        open.postMessage({ type: 'open-page', pageId: data.pageId, comments: data.kind === 'comment' });
      } else {
        await self.clients.openWindow(url);
      }
      await updateBadge();
    })(),
  );
});

self.addEventListener('notificationclose', (event) => {
  event.waitUntil(updateBadge());
});
