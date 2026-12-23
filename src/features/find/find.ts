import type { Page, Tag } from '../../data/types';
import { addDays, fromKey, toKey } from '../../lib/date';

export type FindFilters = { childId: string; author: '' | 'mom' | 'dad'; query?: string; hiddenId?: string };

export function filterPages(pages: Page[], tags: Tag[], filters: FindFilters): Page[] {
  const query = filters.query?.trim().toLocaleLowerCase() ?? '';
  const matchingTags = new Set(tags.filter((tag) => tag.label.toLocaleLowerCase().includes(query)).map((tag) => tag.id));
  return pages.filter((page) => page.id !== filters.hiddenId &&
    (!filters.childId || page.childId === filters.childId) &&
    (!filters.author || page.authorId === filters.author) &&
    (!query || page.text.toLocaleLowerCase().includes(query) || page.tagIds.some((id) => matchingTags.has(id))))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
}

export function monthLabels(pages: Page[], currentYear: string): string[] {
  return pages.map((page, index) => {
    const month = page.date.slice(0, 7);
    if (index && pages[index - 1].date.slice(0, 7) === month) return '';
    const year = month.slice(0, 4);
    const previousYear = pages[index - 1]?.date.slice(0, 4) ?? currentYear;
    return `${year !== previousYear ? `${year}년 ` : ''}${Number(month.slice(5))}월`;
  });
}

export function searchExcerpt(text: string, query: string, length = 90, before = 12) {
  const needle = query.trim().toLocaleLowerCase();
  const index = needle ? text.toLocaleLowerCase().indexOf(needle) : -1;
  const start = Math.max(0, index - before);
  const end = Math.max(start + length, index + needle.length);
  const excerpt = text.slice(start, end);
  const parts: { text: string; match: boolean }[] = [];
  if (start) parts.push({ text: '…', match: false });
  let cursor = 0;
  while (needle) {
    const at = excerpt.toLocaleLowerCase().indexOf(needle, cursor);
    if (at < 0) break;
    if (at > cursor) parts.push({ text: excerpt.slice(cursor, at), match: false });
    parts.push({ text: excerpt.slice(at, at + needle.length), match: true });
    cursor = at + needle.length;
  }
  parts.push({ text: excerpt.slice(cursor) + (end < text.length ? '…' : ''), match: false });
  return parts;
}

export function shiftMonth(month: string, delta: number): string {
  const date = fromKey(`${month.slice(0, 7)}-01`);
  date.setMonth(date.getMonth() + delta);
  return toKey(date).slice(0, 7);
}

export function calendarCells(month: string, pages: Page[]) {
  const first = `${month.slice(0, 7)}-01`;
  const offset = fromKey(first).getDay();
  const days = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  const byDate = new Map<string, Page[]>();
  pages.forEach((page) => byDate.set(page.date, [...(byDate.get(page.date) ?? []), page]));
  return Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, index) => {
    const date = addDays(first, index - offset);
    const entries = byDate.get(date) ?? [];
    return { date, inMonth: date.startsWith(month.slice(0, 7)), pages: entries, photo: entries.find((page) => page.photos.length)?.photos[0] };
  });
}

export function monthIndex(pages: Page[], month: string) {
  const index = pages.findIndex((page) => page.date.slice(0, 7) <= month);
  return index < 0 ? Math.max(0, pages.length - 1) : index;
}
