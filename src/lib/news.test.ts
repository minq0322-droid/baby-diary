import { describe, expect, it } from 'vitest';
import { freshPageIds } from './news';

describe('freshPageIds', () => {
  const pages = [
    { id: 'a', authorId: 'mom' as const, createdAt: '2026-12-01T01:00:00Z' },
    { id: 'b', authorId: 'dad' as const, createdAt: '2026-12-01T02:00:00Z' },
    { id: 'c', authorId: 'mom' as const, createdAt: '2026-11-01T00:00:00Z' },
  ];
  const comments = [{ pageId: 'c', authorId: 'mom', createdAt: '2026-12-01T03:00:00Z' }];

  it('marks other people\'s new pages and new comments, never mine', () => {
    expect([...freshPageIds(pages, comments, 'dad', '2026-12-01T00:00:00Z')].sort()).toEqual(['a', 'c']);
    expect(freshPageIds(pages, comments, 'mom', '2026-12-01T00:00:00Z')).toEqual(new Set(['b']));
  });

  it('marks nothing without a time', () => {
    expect(freshPageIds(pages, comments, 'dad', '').size).toBe(0);
  });
});
