// 2026-12-01 (작가): 알림을 놓쳐도 알 수 있게, 기록(피드)을 마지막으로 본 뒤 다른 가족이 남긴
// 새 글·댓글을 표시한다(인스타그램 활동 점). 기기마다 따로 기억한다.
import type { Comment, Page } from '../data/types';

const KEY = 'yuga-feed-seen';
const listeners = new Set<() => void>();

/** Pages that are new, or got a new comment, from someone other than me since `since`. */
export function freshPageIds(
  pages: Pick<Page, 'id' | 'authorId' | 'createdAt'>[],
  comments: Pick<Comment, 'pageId' | 'authorId' | 'createdAt'>[],
  memberId: string,
  since: string,
): Set<string> {
  const fresh = new Set<string>();
  if (!since) return fresh;
  for (const page of pages) {
    if (page.authorId !== memberId && page.createdAt > since) fresh.add(page.id);
  }
  for (const comment of comments) {
    if (comment.authorId !== memberId && comment.createdAt > since) fresh.add(comment.pageId);
  }
  return fresh;
}

/** The first visit starts from now, so an existing archive is not all marked new. */
export function readSeen(): string {
  try {
    const value = localStorage.getItem(KEY);
    if (value) return value;
    const now = new Date().toISOString();
    localStorage.setItem(KEY, now);
    return now;
  } catch {
    return '';
  }
}

export function markSeen(): void {
  try {
    localStorage.setItem(KEY, new Date().toISOString());
  } catch {
    // Storage may be unavailable; the dots then simply stay.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeSeen(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
