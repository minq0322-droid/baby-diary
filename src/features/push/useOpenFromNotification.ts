// 2026-12-01 (작가): 알림을 누르면 그 장을 연다(댓글 알림이면 댓글 창까지).
// 앱이 꺼져 있었으면 주소의 ?open= 으로, 켜져 있었으면 서비스워커가 보낸 메시지로 온다.
// 앱을 열면 앱 아이콘 숫자와 쌓인 알림을 지운다(카카오톡처럼).
import { useEffect, useRef } from 'react';
import { clearShownNotifications } from '../../lib/push';

type OpenPage = (pageId: string, comments: boolean) => void;

function takeOpenParam(): { pageId: string; comments: boolean } | null {
  const url = new URL(window.location.href);
  const pageId = url.searchParams.get('open');
  if (!pageId) return null;
  const comments = url.searchParams.get('comments') === '1';
  url.searchParams.delete('open');
  url.searchParams.delete('comments');
  window.history.replaceState(window.history.state, '', url);
  return { pageId, comments };
}

export function useOpenFromNotification(open: OpenPage) {
  const latest = useRef(open);
  latest.current = open;

  useEffect(() => {
    const fromUrl = takeOpenParam();
    if (fromUrl) latest.current(fromUrl.pageId, fromUrl.comments);
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; pageId?: string; comments?: boolean } | null;
      if (data?.type === 'open-page' && data.pageId) latest.current(data.pageId, !!data.comments);
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') void clearShownNotifications();
    };
    onVisible();
    navigator.serviceWorker?.addEventListener('message', onMessage);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      navigator.serviceWorker?.removeEventListener('message', onMessage);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
}
