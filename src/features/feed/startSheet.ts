import type { Page } from '../../data/types';
import { newSheetId, parsePageId } from '../../lib/pageId';

/** A local draft wins; a published sheet must never be reused for a new record. */
export function startSheetId(
  pages: Page[],
  date: string,
  childId: string,
  authorId: Page['authorId'],
  draftId?: string,
): string | undefined {
  const draft = draftId && parsePageId(draftId);
  if (draft && draft.date === date && draft.childId === childId && draft.authorId === authorId
    && !pages.some((page) => page.id === draftId)) return draftId;
  if (pages.some((page) => page.date === date && page.childId === childId && page.authorId === authorId)) {
    return newSheetId(date, childId, authorId);
  }
  return undefined;
}
