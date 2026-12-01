// 2026-12-01 (작가): 상대가 올린 사진을 열기 전에 미리 받아 둔다(최근 2주, 앱이 보일 때, 한가할 때).
// 작은 사본만 받고 기기에 저장되므로 같은 사진을 두 번 받지 않는다.
import { useEffect } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { Page } from '../../data/types';

const RECENT_MS = 14 * 24 * 60 * 60 * 1000;

export function usePhotoPrefetch(store: DataStore, pages: Page[], memberId: string) {
  useEffect(() => {
    if (!store.resolvePhotoThumb || document.visibilityState !== 'visible') return;
    const since = new Date(Date.now() - RECENT_MS).toISOString();
    const sources = pages
      .filter((page) => page.authorId !== memberId && page.updatedAt > since)
      .flatMap((page) => page.photos.map((photo) => photo.src));
    if (!sources.length) return;
    const run = () => {
      for (const src of sources) void store.resolvePhotoThumb?.(src).catch(() => undefined);
    };
    const idle = window.requestIdleCallback?.(run, { timeout: 3000 });
    const timer = idle === undefined ? window.setTimeout(run, 1000) : undefined;
    return () => {
      if (idle !== undefined) window.cancelIdleCallback(idle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [store, pages, memberId]);
}
