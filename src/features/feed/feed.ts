import type { Page } from '../../data/types';
import { addDays } from '../../lib/date';
import type { AuthorFilter } from './AuthorTabs';

export function feedOrder(pages: Page[]): Page[] {
  return [...pages].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

export function filterByAuthor(pages: Page[], author: AuthorFilter): Page[] {
  return author ? pages.filter((page) => page.authorId === author) : pages;
}

export function yearAgoKey(today: string): string | undefined {
  const [year, month, day] = today.split('-');
  if (month === '02' && day === '29') return undefined;
  return `${Number(year) - 1}-${month}-${day}`;
}

export function yearAgoPage(pages: Page[], today: string): Page | undefined {
  const key = yearAgoKey(today);
  return key ? pages.filter((page) => page.date === key).sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0] : undefined;
}

export function clockLabel(iso: string): string {
  const time = new Date(iso);
  if (Number.isNaN(time.getTime())) return '';
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul', hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(time);
}

export function whenLabel(page: Pick<Page, 'date' | 'createdAt'>, today: string): string {
  if (page.date === today) return `오늘 ${clockLabel(page.createdAt)}`.trim();
  if (page.date === addDays(today, -1)) return '어제';
  const [year, month, day] = page.date.split('-');
  const date = `${Number(month)}월 ${Number(day)}일`;
  return year === today.slice(0, 4) ? date : `${year}년 ${date}`;
}
