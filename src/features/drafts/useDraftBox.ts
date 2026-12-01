// 2026-12-01 (작가): 기록(피드) 위 임시 보관함 목록. 화면에 돌아올 때마다 다시 읽는다.
import { useCallback, useEffect, useState } from 'react';
import type { DataStore } from '../../data/DataStore';
import { boxDrafts, type BoxItem } from './draftBox';

export function useDraftBox(store: DataStore, authorId: string | undefined) {
  const [items, setItems] = useState<BoxItem[]>([]);
  const reload = useCallback(() => {
    if (!authorId || store.readOnly) {
      setItems([]);
      return;
    }
    void boxDrafts(store, authorId).then(setItems);
  }, [store, authorId]);
  useEffect(() => {
    reload();
    const onVisible = () => {
      if (document.visibilityState === 'visible') reload();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [reload]);
  return { items, reload };
}
