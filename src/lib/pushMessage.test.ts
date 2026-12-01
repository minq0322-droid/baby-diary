import { describe, expect, it } from 'vitest';
import {
  collapsePages,
  pageName,
  preview,
  pushMessage,
  seoulToday,
  type PushEvent,
} from '../../supabase/functions/push/message.ts';

const event = (patch: Partial<PushEvent> = {}): PushEvent => ({
  id: 1,
  kind: 'page',
  pageId: '2026-12-01__kid1__mom',
  actor: '엄마',
  actorId: 'mom',
  child: '조이',
  date: '2026-12-01',
  text: '',
  hasDrawing: false,
  photoCount: 0,
  comment: null,
  ...patch,
});

describe('push message', () => {
  it('uses the sender as title and the first written line as body', () => {
    const message = pushMessage(event({ text: '\n 처음으로 뒤집기 성공!\n둘째 줄' }), '2026-12-01');
    expect(message).toMatchObject({ title: '엄마', body: '조이 페이지에 새 글: 처음으로 뒤집기 성공!' });
  });

  it('names the day when the page is not for today', () => {
    expect(pageName('조이', '2026-11-30', '2026-12-01')).toBe('조이 11월 30일 페이지');
  });

  it('describes drawing-only and photo pages, and skips empty sheets', () => {
    expect(pushMessage(event({ hasDrawing: true }), '2026-12-01')?.body).toBe('조이 페이지에 그림을 그렸어요 🖍️');
    expect(pushMessage(event({ photoCount: 2, hasDrawing: true }), '2026-12-01')?.body).toBe('조이 페이지에 사진 2장을 올렸어요');
    expect(pushMessage(event(), '2026-12-01')).toBeNull();
  });

  it('words comments and likes like a chat and a feed', () => {
    expect(pushMessage(event({ kind: 'comment', comment: '너무 귀엽다' }), '2026-12-01')?.body).toBe('💬 조이 페이지에 댓글: 너무 귀엽다');
    expect(pushMessage(event({ kind: 'like', actor: '아빠' }), '2026-12-01')).toMatchObject({ title: '아빠', body: '❤️ 조이 페이지를 좋아해요' });
  });

  it('words a memory from a year ago for everyone', () => {
    const memory = pushMessage(event({ kind: 'memory', date: '2025-12-01', text: '첫 이유식' }), '2026-12-01');
    expect(memory).toMatchObject({ title: '1년 전 오늘', body: '조이: 첫 이유식', tag: 'memory' });
    expect(pushMessage(event({ kind: 'memory', hasDrawing: true }), '2026-12-01')?.body).toBe('조이의 그림 한 장');
  });

  it('shortens long lines', () => {
    expect(preview('가'.repeat(80))).toHaveLength(60);
  });

  it('collapses more than three new pages from one person', () => {
    const many = [1, 2, 3, 4].map((id) => event({ id, pageId: `p${id}`, text: '글' }));
    const result = collapsePages([...many, event({ id: 9, kind: 'like' })]);
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ summary: { body: '새 글 4개를 남겼어요' } });
    expect(collapsePages(many.slice(0, 3))).toHaveLength(3);
  });

  it('uses the Seoul date', () => {
    expect(seoulToday(new Date('2026-11-30T16:30:00Z'))).toBe('2026-12-01');
  });
});
