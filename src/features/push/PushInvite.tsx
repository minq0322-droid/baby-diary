// 2026-12-01 (작가): 처음 저장한 뒤 한 번만 「알림 받을까요?」를 묻는다. 설정 깊숙이 두면 아무도 켜지 않는다.
// 아이폰은 누름 없이 권한을 물을 수 없으므로 휴대폰 권한 창이 아니라 앱 안의 시트로 먼저 묻는다.
import { useEffect, useState } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { Member } from '../../data/types';
import { Sheet } from '../../components/Sheet';
import { DEFAULT_PUSH_PREFS, currentSubscription, pushSupport, readPushEnv } from '../../lib/push';
import { enablePush, hasPush } from './pushStore';
import { subject } from '../../lib/josa';

const ASKED = 'yuga-push-invite';

function alreadyAsked(): boolean {
  try {
    return localStorage.getItem(ASKED) === '1';
  } catch {
    return true;
  }
}

function rememberAsked() {
  try {
    localStorage.setItem(ASKED, '1');
  } catch {
    // Storage may be unavailable; asking again later is harmless.
  }
}

/** Shows once, after `trigger` turns true, when this device could get notifications but does not. */
export function PushInvite({ store, members, trigger }: { store: DataStore; members: Member[]; trigger: boolean }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!trigger || !hasPush(store) || alreadyAsked()) return;
    if (pushSupport(readPushEnv()) !== 'ready') return;
    let active = true;
    void currentSubscription().then((subscription) => {
      if (active && !subscription) setOpen(true);
    });
    return () => {
      active = false;
    };
  }, [trigger, store]);

  if (!open || !hasPush(store)) return null;
  const me = store.getCurrentMemberId();
  const other = members.find((member) => member.id !== me)?.displayName ?? '가족';
  const close = () => {
    rememberAsked();
    setOpen(false);
  };
  const accept = async () => {
    setBusy(true);
    setError('');
    try {
      await enablePush(store, DEFAULT_PUSH_PREFS);
      close();
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : '';
      if (message === 'denied' || message === 'dismissed') close();
      else setError('지금은 켜지 못했어요. 설정 › 알림에서 다시 켤 수 있어요.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet title="알림 받기" onClose={close}>
      <div className="push-invite">
        <p>{subject(other)} 글이나 댓글을 남기면 바로 알려 드릴까요?</p>
        {error && <p role="alert">{error}</p>}
        <button type="button" className="primary-btn" disabled={busy} onClick={() => void accept()}>
          알림 받기
        </button>
        <button type="button" className="secondary-btn" disabled={busy} onClick={close}>
          나중에
        </button>
      </div>
    </Sheet>
  );
}
