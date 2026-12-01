// 2026-12-01 (작가): 이 기기에서 새 글·댓글·좋아요 푸시 알림 받기.
// 아이폰은 「홈 화면에 추가」한 앱에서만 웹 푸시를 받을 수 있다(iOS 16.4 이상).

export type PushPrefs = { newPages: boolean; comments: boolean; likes: boolean; memories: boolean };

export const DEFAULT_PUSH_PREFS: PushPrefs = { newPages: true, comments: true, likes: true, memories: true };

/** What the 알림 section can offer on this device. */
export type PushSupport = 'ready' | 'unsupported' | 'install' | 'denied';

export type PushEnv = {
  hasPush: boolean;
  isIos: boolean;
  standalone: boolean;
  permission: NotificationPermission | 'none';
};

export function pushSupport(env: PushEnv): PushSupport {
  if (env.isIos && !env.standalone) return 'install';
  if (!env.hasPush) return 'unsupported';
  if (env.permission === 'denied') return 'denied';
  return 'ready';
}

export function readPushEnv(): PushEnv {
  const nav = navigator as Navigator & { standalone?: boolean };
  const isIos =
    /iPhone|iPad|iPod/.test(nav.userAgent) ||
    (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  return {
    hasPush: 'serviceWorker' in nav && 'PushManager' in window && 'Notification' in window,
    isIos,
    standalone: nav.standalone === true || window.matchMedia('(display-mode: standalone)').matches,
    permission: 'Notification' in window ? Notification.permission : 'none',
  };
}

export function base64UrlToBytes(value: string): Uint8Array {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
}

export async function currentSubscription(): Promise<PushSubscription | null> {
  if (!('serviceWorker' in navigator)) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager.getSubscription()) ?? null;
}

/** Asks for permission (must run from a tap on iPhone) and subscribes this device. */
export async function subscribeThisDevice(publicKey: string): Promise<PushSubscription> {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error(permission === 'denied' ? 'denied' : 'dismissed');
  const registration = await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  if (existing) return existing;
  return registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: base64UrlToBytes(publicKey),
  });
}

/** Clears the app icon number and the notifications already shown, as a chat app does on open. */
export async function clearShownNotifications(): Promise<void> {
  const nav = navigator as Navigator & { clearAppBadge?: () => Promise<void> };
  await nav.clearAppBadge?.().catch(() => undefined);
  if (!('serviceWorker' in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration();
  const shown = (await registration?.getNotifications()) ?? [];
  shown.forEach((notification) => notification.close());
}
