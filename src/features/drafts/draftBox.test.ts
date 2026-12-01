import { describe, expect, it } from 'vitest';
import type { Page } from '../../data/types';
import { mergeDrafts } from './draftBox';

const page = (id: string, patch: Partial<Page> = {}): Page => ({
  id,
  childId: 'kid1',
  date: '2026-12-01',
  authorId: 'mom',
  drawing: [],
  photos: [],
  text: '글',
  tagIds: [],
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
  ...patch,
});

describe('mergeDrafts', () => {
  it('keeps the newer copy of the same page and sorts newest first', () => {
    const result = mergeDrafts(
      [{ page: page('a', { text: '기기' }), savedAt: '2026-12-01T03:00:00Z' }],
      [page('a', { text: '서버', updatedAt: '2026-12-01T02:00:00Z' }), page('b', { updatedAt: '2026-12-01T04:00:00Z' })],
      () => undefined,
      'mom',
    );
    expect(result.map((item) => item.page.id)).toEqual(['b', 'a']);
    expect(result[1].page.text).toBe('기기');
  });

  it('leaves out other writers, empty sheets and drafts equal to the published page', () => {
    const live = page('c');
    const result = mergeDrafts(
      [],
      [page('c', { updatedAt: '2026-12-02T00:00:00Z' }), page('d', { authorId: 'dad' }), page('e', { text: ' ' })],
      (id) => (id === 'c' ? live : undefined),
      'mom',
    );
    expect(result).toEqual([]);
  });
});
