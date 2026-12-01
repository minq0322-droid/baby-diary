// 2026-12-01 (작가): 자동 저장이 된 뒤로 「진짜 저장됐나?」 불안이 없도록, 내 장에는 저장 상태를
// 늘 작게 보인다(HOUSE §6): 저장됨 · 저장 중 · 연결 끊김 · 임시 저장 실패.
import type { SyncState } from '../../data/types';

export type SaveState = { kind: 'saved' | 'saving' | 'offline' | 'failed'; text: string };

export function saveState({
  dirty,
  draft,
  sync,
  everSaved,
}: {
  dirty: boolean;
  draft: string;
  sync: SyncState;
  everSaved: boolean;
}): SaveState | null {
  if (dirty && draft === 'failed') return { kind: 'failed', text: '임시 저장 실패 · 저장을 눌러 주세요' };
  if (sync === 'retrying' || sync === 'error') return { kind: 'offline', text: '연결 끊김' };
  if (dirty || sync === 'saving') return { kind: 'saving', text: '저장 중' };
  return everSaved ? { kind: 'saved', text: '저장됨' } : null;
}
