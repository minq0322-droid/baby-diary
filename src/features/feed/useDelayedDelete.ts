import { useCallback, useEffect, useRef, useState } from 'react';
import type { DataStore } from '../../data/DataStore';

export function useDelayedDelete(store: DataStore) {
  const [hiddenId, setHiddenId] = useState<string>();
  const pending = useRef<{ id: string; timer: number }>();
  const commit = useCallback(() => {
    const item = pending.current;
    if (!item) return;
    window.clearTimeout(item.timer);
    pending.current = undefined;
    store.deletePage(item.id);
    setHiddenId(undefined);
  }, [store]);
  const remove = useCallback((id: string) => {
    commit();
    setHiddenId(id);
    pending.current = { id, timer: window.setTimeout(commit, 5000) };
  }, [commit]);
  const undo = useCallback(() => {
    if (pending.current) window.clearTimeout(pending.current.timer);
    pending.current = undefined;
    setHiddenId(undefined);
  }, []);
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') commit();
    };
    window.addEventListener('pagehide', commit);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', commit);
      document.removeEventListener('visibilitychange', onHide);
      commit();
    };
  }, [commit]);
  return { hiddenId, remove, undo };
}
