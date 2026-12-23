import { describe, expect, it } from 'vitest';
import type { Page, Tag } from '../../data/types';
import { calendarCells, filterPages, monthIndex, monthLabels, searchExcerpt, shiftMonth } from './find';

const page = (id: string, date: string, extra: Partial<Page> = {}): Page => ({
  id, date, childId: 'kid1', authorId: 'mom', drawing: [], photos: [], text: '공원에서 놀았어요', tagIds: [],
  createdAt: date + 'T10:00:00Z', updatedAt: date + 'T10:00:00Z', ...extra,
});

describe('찾기 계산', () => {
  it('아이, 사람, 숨긴 장과 배지 검색을 함께 적용하고 같은 날 최신 장을 앞에 둔다', () => {
    const pages = [page('a', '2026-12-23'), page('b', '2026-12-23', { createdAt: '2026-12-23T11:00:00Z', tagIds: ['first'] }),
      page('c', '2026-12-22', { childId: 'kid2' }), page('d', '2026-12-21', { authorId: 'dad' })];
    expect(filterPages(pages, [], { childId: 'kid1', author: 'mom', hiddenId: 'a' }).map((p) => p.id)).toEqual(['b']);
    expect(filterPages(pages, [{ id: 'first', label: '첫걸음' } as Tag], { childId: '', author: '', query: '걸음' }).map((p) => p.id)).toEqual(['b']);
    expect(filterPages(pages, [], { childId: '', author: '', query: '공원' }).map((p) => p.id)).toEqual(['b', 'a', 'c', 'd']);
  });
  it('월 첫 칸과 해 경계에만 이름표를 붙인다', () => {
    expect(monthLabels([page('a', '2026-12-23'), page('b', '2026-12-01'), page('c', '2025-12-01'), page('d', '2025-11-01')], '2026')).toEqual(['12월', '', '2025년 12월', '11월']);
  });
  it('검색어 주변을 발췌하고 반복된 검색어와 정규식 문자를 그대로 강조한다', () => {
    const text = '가'.repeat(100) + '[공원] 공원에서 공원';
    const excerpt = searchExcerpt(text, '공원');
    expect(excerpt[0].text).toBe('…');
    expect(excerpt.filter((part) => part.match)).toHaveLength(3);
    expect(searchExcerpt(text, '[공원]').filter((part) => part.match)[0].text).toBe('[공원]');
    expect(searchExcerpt('안녕', '')).toEqual([{ text: '안녕', match: false }]);
  });
  it('윤년과 앞뒤 빈 칸을 포함하고 그날 첫 사진을 찾는다', () => {
    const photo = { id: 'photo', src: 'photo.jpg', x: 0, y: 0, w: 1, rotation: 0 };
    const cells = calendarCells('2024-02', [page('a', '2024-02-29'), page('b', '2024-02-29', { photos: [photo] })]);
    expect(cells).toHaveLength(35);
    expect(cells.filter((cell) => cell.inMonth)).toHaveLength(29);
    expect(cells.find((cell) => cell.date === '2024-02-29')?.photo).toBe(photo);
    expect(cells[0].inMonth).toBe(false);
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
  });
  it('기록이 없는 달은 다음으로 오래된 칸을 가리킨다', () => {
    const pages = [page('a', '2026-12-01'), page('b', '2026-10-01')];
    expect(monthIndex(pages, '2026-11')).toBe(1);
    expect(monthIndex(pages, '2025-01')).toBe(1);
    expect(monthIndex([], '2026-11')).toBe(0);
  });
});
