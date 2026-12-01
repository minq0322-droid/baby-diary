// 2026-12-01 (작가): 임시 보관함. 「게시」 전의 장은 이 기기(바로바로)와 서버의 내 칸(가끔·임시 저장 때)에 둔다.
// 서버의 내 칸은 쓴 사람만 볼 수 있어서 상대에게 보이지도, 알림이 가지도 않는다.
import type { DataStore } from '../../data/DataStore';
import type { Page } from '../../data/types';
import { clearDraft, listDrafts, writeDraft, type Draft } from '../../lib/draft';

export type BoxItem = { page: Page; savedAt: string };

const sameContent = (a: Page, b: Page) =>
  JSON.stringify({ ...a, updatedAt: '', createdAt: '' }) === JSON.stringify({ ...b, updatedAt: '', createdAt: '' });

const hasContent = (page: Page) =>
  !!(page.text.trim() || page.drawing.some((stroke) => stroke.color !== 'erase') || page.photos.length);

/** Device and server drafts as one list, newest first; drafts that match the published page are left out. */
export function mergeDrafts(
  device: Pick<Draft, 'page' | 'savedAt'>[],
  server: Page[],
  published: (id: string) => Page | undefined,
  authorId: string,
): BoxItem[] {
  const items = new Map<string, BoxItem>();
  const add = (item: BoxItem) => {
    const known = items.get(item.page.id);
    if (!known || known.savedAt < item.savedAt) items.set(item.page.id, item);
  };
  server.forEach((page) => add({ page, savedAt: page.updatedAt }));
  device.forEach((draft) => add({ page: draft.page, savedAt: draft.savedAt }));
  return [...items.values()]
    .filter(({ page }) => page.authorId === authorId && hasContent(page))
    .filter(({ page }) => {
      const live = published(page.id);
      return !live || !sameContent(live, page);
    })
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

export async function boxDrafts(store: DataStore, authorId: string): Promise<BoxItem[]> {
  const server = (await store.listPageDrafts?.().catch(() => [])) ?? [];
  return mergeDrafts(listDrafts(), server, (id) => store.getPageById(id), authorId);
}

/** 임시 저장: this device at once, then the writer's own server box. */
export async function keepDraft(store: DataStore, page: Page, baseUpdatedAt: string | null): Promise<void> {
  const now = new Date().toISOString();
  writeDraft(page, baseUpdatedAt);
  await store.savePageDraft?.({ ...page, updatedAt: now });
}

/** After 게시 or 버리기. */
export async function dropDraft(store: DataStore, id: string): Promise<void> {
  clearDraft(id);
  await store.deletePageDraft?.(id).catch(() => undefined);
}
