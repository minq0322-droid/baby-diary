// 2026-12-01 (작가): 푸시 알림 문구. 카카오톡처럼 제목은 보낸 사람, 본문은 내용.
// 인스타그램처럼 같은 장의 알림은 하나로 겹치고(tag), 좋아요는 「❤️ … 좋아해요」.
// No Deno or browser APIs here, so vitest can check it (src/lib/pushMessage.test.ts).

export type PushEvent = {
  id: number;
  kind: 'page' | 'comment' | 'like' | 'memory';
  pageId: string;
  actor: string;
  actorId: string;
  child: string | null;
  date: string;
  text: string;
  hasDrawing: boolean;
  photoCount: number;
  comment: string | null;
};

export type PushPayload = {
  title: string;
  body: string;
  tag: string;
  pageId: string;
  kind: PushEvent['kind'];
};

const PREVIEW_LENGTH = 60;

export function preview(text: string): string {
  const line = text.split('\n').map((item) => item.trim()).find(Boolean) ?? '';
  return line.length > PREVIEW_LENGTH ? line.slice(0, PREVIEW_LENGTH - 1) + '…' : line;
}

/** 「조이 페이지」, or 「조이 11월 30일 페이지」 when the page is not for today. */
export function pageName(child: string | null, date: string, today: string): string {
  const who = child ?? '아이';
  if (date === today) return `${who} 페이지`;
  const [, month, day] = date.split('-').map(Number);
  return `${who} ${month}월 ${day}일 페이지`;
}

function pageBody(event: PushEvent, page: string): string | null {
  const line = preview(event.text);
  if (line) return `${page}에 새 글: ${line}`;
  if (event.photoCount > 0) return `${page}에 사진 ${event.photoCount}장을 올렸어요`;
  if (event.hasDrawing) return `${page}에 그림을 그렸어요 🖍️`;
  return null;
}

/** Returns null when there is nothing worth telling (an empty sheet). */
export function pushMessage(event: PushEvent, today: string): PushPayload | null {
  const page = pageName(event.child, event.date, today);
  const base = { title: event.actor, tag: `page-${event.pageId}`, pageId: event.pageId, kind: event.kind };
  if (event.kind === 'page') {
    const body = pageBody(event, page);
    return body ? { ...base, body } : null;
  }
  if (event.kind === 'memory') {
    // 2026-12-01: 1년 전 오늘 — 제목은 보낸 사람 대신 「1년 전 오늘」.
    const who = event.child ?? '아이';
    const line = preview(event.text);
    const body = line
      ? `${who}: ${line}`
      : event.photoCount > 0
        ? `${who}의 사진 ${event.photoCount}장`
        : `${who}의 그림 한 장`;
    return { ...base, title: '1년 전 오늘', tag: 'memory', body };
  }
  if (event.kind === 'comment') {
    const line = preview(event.comment ?? '');
    return line ? { ...base, tag: `comment-${event.pageId}`, body: `💬 ${page}에 댓글: ${line}` } : null;
  }
  return { ...base, tag: `like-${event.pageId}`, body: `❤️ ${page}를 좋아해요` };
}

/**
 * Many new pages from one person at once (a restore, or catching up on a week) become one
 * notification, like Instagram's 「… 외 N개」.
 */
export function collapsePages(events: PushEvent[]): (PushEvent | { summary: PushPayload })[] {
  const pages = new Map<string, PushEvent[]>();
  for (const event of events) {
    if (event.kind !== 'page') continue;
    pages.set(event.actorId, [...(pages.get(event.actorId) ?? []), event]);
  }
  const result: (PushEvent | { summary: PushPayload })[] = [];
  for (const event of events) {
    const group = event.kind === 'page' ? pages.get(event.actorId) ?? [] : [];
    if (group.length <= 3) {
      result.push(event);
      continue;
    }
    if (group[0] !== event) continue;
    result.push({
      summary: {
        title: event.actor,
        body: `새 글 ${group.length}개를 남겼어요`,
        tag: `pages-${event.actorId}`,
        pageId: event.pageId,
        kind: 'page',
      },
    });
  }
  return result;
}

/** Asia/Seoul calendar date, without toISOString(). */
export function seoulToday(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}
