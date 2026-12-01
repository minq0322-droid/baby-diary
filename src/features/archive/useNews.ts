// 2026-12-01 (작가): 홈·아래 탭의 기록 아이콘에 새 소식 점.
import { useSyncExternalStore } from 'react';
import type { StoreSnapshot } from '../../data/types';
import { freshPageIds, readSeen, subscribeSeen } from '../../lib/news';

export function useHasNews(snapshot: StoreSnapshot, memberId: string): boolean {
  const since = useSyncExternalStore(subscribeSeen, readSeen, readSeen);
  return freshPageIds(snapshot.pages, snapshot.comments, memberId, since).size > 0;
}
