import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { Page, StoreSnapshot } from '../../data/types';
import { dayCounter, todayKey } from '../../lib/date';
import { Icon } from '../../components/Icon';
import { Toast } from '../../components/Toast';
import { ProfilePortrait } from '../home/ProfilePortrait';
import { FeedPost } from './FeedPost';
import { FeedComments } from './FeedComments';
import { AuthorTabs, type AuthorFilter } from './AuthorTabs';
import { feedOrder, filterByAuthor, yearAgoPage } from './feed';
import { freshPageIds, markSeen, readSeen } from '../../lib/news';
import { useDraftBox } from '../drafts/useDraftBox';
import { DraftBoxSheet } from '../drafts/DraftBoxSheet';
import { dropDraft, keepDraft, type BoxItem } from '../drafts/draftBox';
import { writeDraft } from '../../lib/draft';
import '../../styles/feed.css';

const STEP = 20;
const memory = { y: 0, limit: STEP, filter: '' as AuthorFilter, restore: false, anchor: '', top: 0, since: '' };
export function resetFeedMemory() {
  Object.assign(memory, { y: 0, limit: STEP, filter: '', restore: false, anchor: '', top: 0, since: '' });
}

export function FeedScreen({ snapshot, store, hiddenId, openPost, onEdit, onDelete, writeOn, onChild, onSettings }: {
  store: DataStore;
  snapshot: StoreSnapshot;
  hiddenId?: string;
  openPost: (pageId: string) => void;
  onEdit: (page: Page) => void;
  onDelete: (id: string) => void;
  writeOn: (date: string, childId: string) => void;
  onChild: (id: string) => void;
  onSettings: () => void;
}) {
  const saved = useRef(memory.restore ? { ...memory } : undefined);
  const [filter, setFilter] = useState<AuthorFilter>(memory.filter);
  const [limit, setLimit] = useState(memory.restore ? memory.limit : STEP);
  const [commentsFor, setCommentsFor] = useState<string>();
  const [since] = useState(() => memory.restore ? memory.since : readSeen());
  const latest = useRef({ filter, limit, since });
  latest.current = { filter, limit, since };
  const sentinel = useRef<HTMLDivElement>(null);
  const memberId = store.getCurrentMemberId();
  const writer = !store.readOnly && (memberId === 'dad' || memberId === 'mom')
    && snapshot.members.find((member) => member.id === memberId)?.role !== 'reader' ? memberId : undefined;
  const box = useDraftBox(store, writer);
  const [boxOpen, setBoxOpen] = useState(false);
  const [dropped, setDropped] = useState<BoxItem>();
  const draftDeletion = useRef<Promise<unknown>>(Promise.resolve());
  const removeDraft = (item: BoxItem) => {
    setBoxOpen(false);
    setDropped(item);
    draftDeletion.current = dropDraft(store, item.page.id).catch(() => undefined);
    void draftDeletion.current.then(box.reload);
  };
  const undoDraft = () => {
    const item = dropped;
    setDropped(undefined);
    if (item) {
      writeDraft(item.page, null);
      void draftDeletion.current.then(() => keepDraft(store, item.page, null))
        .catch(() => undefined).then(box.reload);
    }
  };
  useEffect(() => markSeen(), []);
  useEffect(() => {
    if (!dropped) return;
    const timer = window.setTimeout(() => setDropped(undefined), 5000);
    return () => window.clearTimeout(timer);
  }, [dropped]);
  const children = [...snapshot.children].sort((a, b) => a.sortOrder - b.sortOrder);
  const all = feedOrder(filterByAuthor(snapshot.pages.filter((page) => page.id !== hiddenId), filter));
  const visible = all.slice(0, limit);
  const today = todayKey();
  const fresh = freshPageIds(snapshot.pages, snapshot.comments, memberId, since);
  const memoryPage = yearAgoPage(all, today);
  const more = limit < all.length;
  const memoryIndex = all.findIndex((page) => page.date !== today);
  const names = {
    mom: snapshot.members.find((member) => member.id === 'mom')?.displayName ?? '엄마',
    dad: snapshot.members.find((member) => member.id === 'dad')?.displayName ?? '아빠',
  };
  useLayoutEffect(() => {
    const spot = saved.current;
    memory.restore = false;
    window.scrollTo(0, spot?.y ?? 0);
    const post = spot?.anchor && document.querySelector(`[data-page="${CSS.escape(spot.anchor)}"]`);
    let request = 0;
    if (post && spot) {
      const until = performance.now() + 1500;
      const settle = () => {
        const shift = post.getBoundingClientRect().top - spot.top;
        if (Math.abs(shift) > 1) window.scrollTo(0, window.scrollY + shift);
        if (performance.now() < until) request = requestAnimationFrame(settle);
      };
      settle();
    }
    const stop = () => cancelAnimationFrame(request);
    window.addEventListener('pointerdown', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('keydown', stop);
    return () => {
      stop();
      window.removeEventListener('pointerdown', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('keydown', stop);
      const anchor = [...document.querySelectorAll<HTMLElement>('.feed-post[data-page]')]
        .find((element) => element.getBoundingClientRect().bottom > 52);
      Object.assign(memory, latest.current, {
        y: window.scrollY, restore: true, anchor: anchor?.dataset.page ?? '',
        top: anchor?.getBoundingClientRect().top ?? 0,
      });
    };
  }, []);
  useEffect(() => {
    const target = sentinel.current;
    if (!target || !more) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setLimit((value) => value + STEP);
    }, { rootMargin: '600px 0px' });
    observer.observe(target);
    return () => observer.disconnect();
  }, [more, limit]);
  const memoryRow = memoryPage && (
    <button type="button" className="feed-memory" onClick={() => openPost(memoryPage.id)}>
      <Icon name="calendar" /><span>1년 전 오늘 · {children.find((child) => child.id === memoryPage.childId)?.nickname || children.find((child) => child.id === memoryPage.childId)?.name}</span><Icon name="arrow" />
    </button>
  );
  return (
    <main className="feed-screen">
      <header className="feed-top">
        <h1>육아 기록</h1>
        <AuthorTabs value={filter} names={names} onChange={(value) => {
          setFilter(value);
          setLimit(STEP);
          window.scrollTo(0, 0);
        }} />
        <button type="button" className="round-btn" aria-label="설정" onClick={onSettings}><Icon name="settings" /></button>
      </header>
      <div className="feed-children" aria-label="아이별 기록 찾기">
        {children.map((child) => {
          const written = (author: 'mom' | 'dad') => snapshot.pages.some((page) => page.id !== hiddenId && page.date === today && page.childId === child.id && page.authorId === author);
          const mom = written('mom');
          const dad = written('dad');
          const days = dayCounter(child, today);
          const summary = [mom && '오늘 엄마 씀', dad && '오늘 아빠 씀'].filter(Boolean).join(', ');
          return (
            <button type="button" className="feed-child" key={child.id}
              aria-label={`${child.nickname || child.name} ${days}${summary ? `, ${summary}` : ', 오늘 기록 없음'}, 기록 찾기`}
              onClick={() => onChild(child.id)}>
              <span className={`feed-today-ring${mom ? ' mom-written' : ''}${dad ? ' dad-written' : ''}`} aria-hidden="true">
                <span className="feed-child-portrait"><ProfilePortrait child={child} store={store} /></span>
              </span>
              <span className="feed-child-meta"><b>{child.nickname || child.name}</b><small>{days}</small></span>
            </button>
          );
        })}
      </div>
      {box.items.length > 0 && <button type="button" className="draft-entry" onClick={() => setBoxOpen(true)}>
        <span>임시 보관함</span><b>{box.items.length}</b><Icon name="arrow" />
      </button>}
      {!all.length && <div className="feed-empty">
        <p>{filter ? `${names[filter]}가 쓴 글이 아직 없어요` : '아직 기록이 없어요'}</p>
        {!snapshot.pages.some((page) => page.id !== hiddenId) && writer && children[0] && (
          <button type="button" className="primary-btn" onClick={() => writeOn(today, children[0].id)}>오늘 기록 쓰기</button>
        )}
      </div>}
      {visible.map((page, index) => {
        const child = children.find((item) => item.id === page.childId);
        const reactions = snapshot.reactions.filter((item) => item.pageId === page.id);
        return <Fragment key={page.id}>
          {index === memoryIndex && memoryRow}
          {child && <FeedPost page={page} child={child} store={store} tags={snapshot.tags} members={snapshot.members}
            fresh={fresh.has(page.id)} liked={reactions.some((item) => item.memberId === memberId)} hearts={reactions.length}
            comments={snapshot.comments.filter((item) => item.pageId === page.id)}
            onEdit={writer === page.authorId ? () => onEdit(page) : undefined}
            onDelete={writer === page.authorId ? () => onDelete(page.id) : undefined}
            onHeart={() => {
              if (!store.readOnly) store.toggleReaction(page.id);
            }}
            onComments={() => setCommentsFor(page.id)} />}
        </Fragment>;
      })}
      {memoryIndex === -1 && !more && memoryRow}
      {more && <div ref={sentinel} className="feed-sentinel" aria-hidden="true" />}
      {!more && all.length > 0 && <p className="feed-end">여기까지 {all.length}장</p>}
      <Toast message="임시 저장을 지웠어요" visible={!!dropped} onUndo={undoDraft} />
      {boxOpen && <DraftBoxSheet items={box.items} children={children} store={store} onClose={() => setBoxOpen(false)}
        onDelete={removeDraft} onOpen={(item) => {
          setBoxOpen(false);
          onEdit(item.page);
        }} />}
      {commentsFor && commentsFor !== hiddenId && <FeedComments store={store} snapshot={snapshot} pageId={commentsFor} onClose={() => setCommentsFor(undefined)} />}
    </main>
  );
}
