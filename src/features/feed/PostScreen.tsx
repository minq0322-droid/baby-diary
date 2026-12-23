import { useEffect, useLayoutEffect, useState } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { Page, StoreSnapshot } from '../../data/types';
import { formatHeader, todayKey } from '../../lib/date';
import { Icon } from '../../components/Icon';
import { FeedPost } from './FeedPost';
import { FeedComments } from './FeedComments';
import '../../styles/feed.css';

export function PostScreen({ store, snapshot, pageId, openComments, backLabel, onBack, onEdit, onDelete }: {
  store: DataStore;
  snapshot: StoreSnapshot;
  pageId: string;
  openComments?: boolean;
  backLabel: '찾기로' | '피드로';
  onBack: () => void;
  onEdit: (page: Page) => void;
  onDelete: (id: string) => void;
}) {
  const [loaded, setLoaded] = useState<Page>();
  const [comments, setComments] = useState(!!openComments);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const listed = snapshot.pages.find((item) => item.id === pageId);
  const page = store.getPageById(pageId) ?? loaded;
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    let active = true;
    if (store.getPageById(pageId) || !listed) return;
    setFailed(false);
    void store.loadPage(pageId).then((value) => {
      if (active) setLoaded(value);
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
    };
  }, [store, pageId, listed, retry]);
  const child = page && snapshot.children.find((item) => item.id === page.childId);
  const memberId = store.getCurrentMemberId();
  const own = !store.readOnly && page?.authorId === memberId
    && snapshot.members.find((member) => member.id === memberId)?.role !== 'reader';
  const reactions = snapshot.reactions.filter((item) => item.pageId === pageId);
  const date = page?.date ?? listed?.date;
  return (
    <main className="feed-screen post-screen">
      <header className="post-top">
        <button type="button" className="round-btn" aria-label={backLabel} onClick={onBack}><Icon name="back" /></button>
        <h1>{date ? `${date.slice(0, 4) === todayKey().slice(0, 4) ? '' : `${date.slice(0, 4)}년 `}${formatHeader(date)}` : '기록'}</h1>
      </header>
      {page && child ? (
        <FeedPost page={page} child={child} store={store} members={snapshot.members} tags={snapshot.tags}
          expanded liked={reactions.some((item) => item.memberId === memberId)} hearts={reactions.length}
          comments={snapshot.comments.filter((item) => item.pageId === pageId)}
          onEdit={own ? () => onEdit(page) : undefined}
          onDelete={own ? () => onDelete(pageId) : undefined}
          onHeart={() => {
            if (!store.readOnly) store.toggleReaction(pageId);
          }}
          onComments={() => setComments(true)} />
      ) : failed ? (
        <div className="feed-empty"><p>기록을 불러오지 못했어요</p><button type="button" onClick={() => setRetry((value) => value + 1)}>다시 시도</button></div>
      ) : <p className="feed-empty">{listed ? '기록을 불러오고 있어요' : '기록을 찾을 수 없어요'}</p>}
      {page && comments && <FeedComments store={store} snapshot={snapshot} pageId={pageId} onClose={() => setComments(false)} />}
    </main>
  );
}
