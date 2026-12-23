import { describe, expect, it } from 'vitest';
import type { Page } from '../../data/types';
import { clockLabel, feedOrder, filterByAuthor, whenLabel, yearAgoKey, yearAgoPage } from './feed';

const page = (id: string, date: string, createdAt: string, authorId: Page['authorId'] = 'mom'): Page => ({
  id, childId: 'kid1', date, authorId, drawing: [], photos: [], text: '', tagIds: [], createdAt, updatedAt: createdAt,
});

describe('feed', () => {
  it('orders days and sheets newest first without changing the input', () => {
    const input = [
      page('a', '2026-11-13', '2026-11-13T09:00:00+09:00'),
      page('b', '2026-11-14', '2026-11-14T08:00:00+09:00'),
      page('c', '2026-11-14', '2026-11-14T21:00:00+09:00'),
    ];
    expect(feedOrder(input).map((item) => item.id)).toEqual(['c', 'b', 'a']);
    expect(input.map((item) => item.id)).toEqual(['a', 'b', 'c']);
  });

  it('filters by the author while retaining order and all children', () => {
    const mom = page('mom', '2026-12-23', '', 'mom');
    const dad = { ...page('dad', '2026-12-22', '', 'dad'), childId: 'kid2' };
    const input = [mom, dad];
    expect(filterByAuthor(input, '')).toEqual(input);
    expect(filterByAuthor(input, 'mom')).toEqual([mom]);
    expect(filterByAuthor(input, 'dad')).toEqual([dad]);
    expect(filterByAuthor([], 'dad')).toEqual([]);
  });

  it('finds the earliest sheet exactly one year ago, with no leap-day substitution', () => {
    const pages = [
      page('old', '2025-11-15', '2025-11-15T20:00:00+09:00'),
      page('older', '2025-11-15', '2025-11-15T07:00:00+09:00'),
      page('near', '2025-11-14', '2025-11-14T07:00:00+09:00'),
    ];
    expect(yearAgoPage(pages, '2026-11-15')?.id).toBe('older');
    expect(yearAgoPage(pages, '2026-11-16')).toBeUndefined();
    expect(yearAgoKey('2028-02-29')).toBeUndefined();
  });

  it('uses Seoul time regardless of the device timezone', () => {
    expect(clockLabel('2026-12-23T01:20:00Z')).toBe('오전 10:20');
    expect(clockLabel('2026-12-22T15:30:00Z')).toBe('오전 12:30');
    expect(clockLabel('nope')).toBe('');
  });

  it('labels today, yesterday across the year boundary, this year and earlier years', () => {
    expect(whenLabel(page('', '2026-12-23', '2026-12-23T01:20:00Z'), '2026-12-23')).toBe('오늘 오전 10:20');
    expect(whenLabel(page('', '2026-12-22', ''), '2026-12-23')).toBe('어제');
    expect(whenLabel(page('', '2026-12-21', ''), '2026-12-23')).toBe('12월 21일');
    expect(whenLabel(page('', '2025-12-21', ''), '2026-12-23')).toBe('2025년 12월 21일');
    expect(whenLabel(page('', '2025-12-31', ''), '2026-01-01')).toBe('어제');
  });
});
