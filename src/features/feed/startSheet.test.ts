import { describe, expect, it, vi } from 'vitest';
import type { Page } from '../../data/types';
import { newSheetId } from '../../lib/pageId';
import { startSheetId } from './startSheet';

vi.mock('../../lib/pageId', async (original) => ({
  ...await original<typeof import('../../lib/pageId')>(),
  newSheetId: vi.fn(() => '2026-12-23__kid1__mom__new12345'),
}));
const published: Page = {
  id: '2026-12-23__kid1__mom', date: '2026-12-23', childId: 'kid1', authorId: 'mom',
  drawing: [], photos: [], text: '이미 게시한 장', tagIds: [], createdAt: '', updatedAt: '',
};
const draftId = '2026-12-23__kid1__mom__draft123';

describe('startSheetId', () => {
  it('leaves the first sheet unspecified when no own sheet has been published', () => {
    expect(startSheetId([], published.date, 'kid1', 'mom')).toBeUndefined();
    expect(startSheetId([{ ...published, authorId: 'dad' }], published.date, 'kid1', 'mom')).toBeUndefined();
    expect(startSheetId([{ ...published, childId: 'kid2' }], published.date, 'kid1', 'mom')).toBeUndefined();
    expect(startSheetId([{ ...published, date: '2026-12-22' }], published.date, 'kid1', 'mom')).toBeUndefined();
  });

  it('continues the newest local draft with or without a published sheet', () => {
    expect(startSheetId([], published.date, 'kid1', 'mom', draftId)).toBe(draftId);
    expect(startSheetId([published], published.date, 'kid1', 'mom', draftId)).toBe(draftId);
  });

  it('creates an additional sheet instead of overwriting a published one', () => {
    const result = startSheetId([published], published.date, 'kid1', 'mom');
    expect(result).toBe('2026-12-23__kid1__mom__new12345');
    expect(newSheetId).toHaveBeenCalledWith(published.date, 'kid1', 'mom');
    expect(result).not.toBe(published.id);
  });

  it('ignores a published id or a draft belonging to a different child or writer', () => {
    expect(startSheetId([published], published.date, 'kid1', 'mom', published.id)).not.toBe(published.id);
    expect(startSheetId([], published.date, 'kid2', 'mom', draftId)).toBeUndefined();
    expect(startSheetId([], published.date, 'kid1', 'dad', draftId)).toBeUndefined();
  });
});
