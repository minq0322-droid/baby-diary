// 2026-12-01 (작가): 내 장에는 상태를 늘 작게 보인다(HOUSE §6).
// 게시 전: 쓰는 중 → 임시 저장됨(이 기기) → 임시 보관함에 저장됨(서버의 내 칸). 게시 뒤: 게시됨.
import type { SyncState } from '../../data/types';

export type SaveState = { kind: 'saved' | 'draft' | 'saving' | 'offline' | 'failed'; text: string };

export function saveState({
  dirty,
  draft,
  sync,
  published,
}: {
  dirty: boolean;
  /** Device draft status, or 'kept' once it is in the server box too. */
  draft: string;
  sync: SyncState;
  published: boolean;
}): SaveState | null {
  if (dirty && draft === 'failed') return { kind: 'failed', text: '임시 저장 실패 · 게시하거나 다시 써 주세요' };
  if (sync === 'retrying' || sync === 'error') return { kind: 'offline', text: '연결 끊김' };
  if (dirty) return { kind: 'draft', text: draft === 'kept' ? '임시 보관함에 저장됨' : draft === 'saved' ? '임시 저장됨' : '쓰는 중' };
  if (published && sync === 'saving') return { kind: 'saving', text: '게시하는 중' };
  return published ? { kind: 'saved', text: '게시됨' } : null;
}
