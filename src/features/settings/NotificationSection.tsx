// 2026-12-01 (작가): 설정 › 알림. 이 기기에서 새 글·댓글·좋아요 푸시 알림을 켜고 끈다.
// 켜기는 꼭 버튼을 눌러서 한다(아이폰은 누름 없이 권한을 물을 수 없다).
import { useEffect, useState } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { SupabaseStore } from '../../data/supabaseStore';
import {
  DEFAULT_PUSH_PREFS,
  currentSubscription,
  pushSupport,
  readPushEnv,
  subscribeThisDevice,
  type PushPrefs,
} from '../../lib/push';

type PushStore = Pick<
  SupabaseStore,
  'pushPublicKey' | 'savePushSubscription' | 'getPushPrefs' | 'deletePushSubscription'
>;

function hasPush(store: DataStore): store is DataStore & PushStore {
  return 'savePushSubscription' in store;
}

const KINDS: { key: keyof PushPrefs; label: string; example: string }[] = [
  { key: 'newPages', label: '새 글', example: '엄마 · 조이 페이지에 새 글' },
  { key: 'comments', label: '댓글', example: '아빠 · 조이 페이지에 댓글' },
  { key: 'likes', label: '좋아요', example: '엄마 · 조이 페이지를 좋아해요' },
];

const HINTS = {
  install: 'Safari나 Chrome의 공유 단추 › 「홈 화면에 추가」로 만든 아이콘으로 열면 알림을 켤 수 있어요.',
  unsupported: '이 브라우저는 알림을 받을 수 없어요.',
  denied: '알림이 막혀 있어요. 휴대폰 설정 › 알림 › 육아기록에서 허용해 주세요.',
} as const;

export function NotificationSection({ store }: { store: DataStore }) {
  if (!hasPush(store)) return null;
  return <PushSettings store={store} />;
}

function Switch({
  checked,
  disabled,
  label,
  detail,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  detail: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className="setting setting-switch"
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <span>
        {label}
        <small>{detail}</small>
      </span>
      <i aria-hidden="true" />
    </button>
  );
}

function PushSettings({ store }: { store: PushStore }) {
  const [support, setSupport] = useState(() => pushSupport(readPushEnv()));
  const [endpoint, setEndpoint] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<PushPrefs>(DEFAULT_PUSH_PREFS);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const subscription = await currentSubscription();
        const saved = subscription ? await store.getPushPrefs(subscription.endpoint) : null;
        if (!active) return;
        setEndpoint(saved && subscription ? subscription.endpoint : null);
        if (saved) setPrefs(saved);
      } catch {
        if (active) setError('알림 설정을 불러오지 못했어요. 연결을 확인해 주세요.');
      } finally {
        if (active) setBusy(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [store]);

  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError('');
    try {
      await task();
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : '';
      if (message === 'denied') setSupport('denied');
      else if (message !== 'dismissed') setError('알림 설정을 바꾸지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    } finally {
      setBusy(false);
    }
  }

  const turnOn = () =>
    run(async () => {
      const subscription = await subscribeThisDevice(await store.pushPublicKey());
      await store.savePushSubscription(subscription, prefs);
      setEndpoint(subscription.endpoint);
    });

  const turnOff = () =>
    run(async () => {
      const subscription = await currentSubscription();
      if (subscription) {
        await store.deletePushSubscription(subscription.endpoint);
        await subscription.unsubscribe();
      }
      setEndpoint(null);
    });

  const changeKind = (key: keyof PushPrefs, value: boolean) =>
    run(async () => {
      const next = { ...prefs, [key]: value };
      const subscription = await currentSubscription();
      if (subscription) await store.savePushSubscription(subscription, next);
      setPrefs(next);
    });

  const on = endpoint !== null;
  return (
    <section className="settings-group">
      <h2>알림</h2>
      {support === 'ready' ? (
        <div className="settings-list">
          <Switch
            checked={on}
            disabled={busy}
            label="이 기기에서 알림 받기"
            detail={on ? '내가 남긴 것은 알리지 않아요' : '새 글, 댓글, 좋아요'}
            onChange={(next) => void (next ? turnOn() : turnOff())}
          />
          {on &&
            KINDS.map((kind) => (
              <Switch
                key={kind.key}
                checked={prefs[kind.key]}
                disabled={busy}
                label={kind.label}
                detail={kind.example}
                onChange={(next) => void changeKind(kind.key, next)}
              />
            ))}
        </div>
      ) : (
        <p className="settings-note">{HINTS[support]}</p>
      )}
      {error && (
        <p className="settings-note" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
