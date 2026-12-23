import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { StoreSnapshot } from '../../data/types';
import { Icon } from '../../components/Icon';
import { todayKey } from '../../lib/date';
import { AuthorTabs, type AuthorFilter } from '../feed/AuthorTabs';
import { FindHeader } from './FindHeader';
import { FindCalendar } from './FindCalendar';
import { FindSearch } from './FindSearch';
import { PhotoGrid } from './PhotoGrid';
import { filterPages, monthIndex } from './find';
import '../../styles/find.css';

type View = 'grid' | 'calendar';
const memory = {
  childId: '', author: '' as AuthorFilter, view: 'grid' as View,
  query: '', searching: false, searchChild: '', limit: 60, y: 0,
  month: '', selected: '',
};

/** 피드에서 아이를 눌러 들어올 때: 보던 검색을 닫고 그 아이의 격자 맨 위에서 시작한다. */
export function resetFindMemory() {
  Object.assign(memory, {
    childId: '', author: '', view: 'grid', query: '', searching: false, searchChild: '',
    limit: 60, y: 0, month: '', selected: '',
  });
}

export function FindScreen({ store, snapshot, childId, onChild, hiddenId, openPost, writeOn }: {
  store: DataStore; snapshot: StoreSnapshot; childId: string; onChild(id: string): void; hiddenId?: string;
  openPost(pageId: string): void; writeOn(date: string, childId: string): void;
}) {
  const today = todayKey();
  const sameChild = memory.childId === childId;
  const [author, setAuthor] = useState<AuthorFilter>(memory.author);
  const [view, setView] = useState<View>(memory.view);
  const [searching, setSearching] = useState(memory.searching);
  const [query, setQuery] = useState(memory.query);
  const [searchChild, setSearchChild] = useState(memory.searchChild);
  const [limit, setLimit] = useState(sameChild ? memory.limit : 60);
  const [month, setMonth] = useState(memory.month || today.slice(0, 7));
  const [selected, setSelected] = useState(memory.selected || today);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const initialY = useRef(sameChild ? memory.y : 0);
  const jump = useRef<string>();
  const previousChild = useRef(childId);
  const children = useMemo(() => [...snapshot.children].sort((a, b) => a.sortOrder - b.sortOrder), [snapshot.children]);
  const child = children.find((item) => item.id === childId) ?? children[0];
  const activeChild = child?.id ?? childId;
  const pages = useMemo(() => filterPages(snapshot.pages, snapshot.tags, {
    childId: searching ? searchChild : activeChild, author, query: searching ? query : '', hiddenId,
  }), [snapshot.pages, snapshot.tags, searching, searchChild, activeChild, author, query, hiddenId]);

  Object.assign(memory, { childId, author, view, searching, query, searchChild, limit, month, selected });

  // The shell uses document scrolling. Capture before a post replaces this screen.
  const open = (id: string) => { memory.y = window.scrollY; openPost(id); };
  const reset = () => { setLimit(60); window.scrollTo(0, 0); memory.y = 0; };
  const chooseAuthor = (value: AuthorFilter) => { setAuthor(value); reset(); };
  useLayoutEffect(() => { window.scrollTo(0, initialY.current); }, []);
  useEffect(() => {
    if (previousChild.current === childId) return;
    previousChild.current = childId;
    setMonth(today.slice(0, 7));
    setSelected(today);
    reset();
  }, [childId, today]);
  useEffect(() => {
    const remember = () => { memory.y = window.scrollY; };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, []);

  useLayoutEffect(() => {
    if (!jump.current || view !== 'grid' || searching) return;
    const targetMonth = jump.current;
    jump.current = undefined;
    const tiles = Array.from(root.current?.querySelectorAll<HTMLElement>('[data-find-month]') ?? []);
    const target = tiles.find((tile) => (tile.dataset.findMonth ?? '') <= targetMonth) ?? tiles[tiles.length - 1];
    if (target) window.scrollTo(0, window.scrollY + target.getBoundingClientRect().top - (tabs.current?.offsetHeight ?? 44) - parseFloat(getComputedStyle(tabs.current!).top || '0'));
  }, [view, limit, searching]);

  const switchView = (value: View) => {
    if (value === view) return;
    if (value === 'calendar') {
      const top = tabs.current?.getBoundingClientRect().bottom ?? 0;
      const visible = Array.from(root.current?.querySelectorAll<HTMLElement>('[data-find-month]') ?? [])
        .find((tile) => tile.getBoundingClientRect().bottom > top);
      const visibleMonth = visible?.dataset.findMonth ?? month;
      setMonth(visibleMonth);
      if (!selected.startsWith(visibleMonth)) setSelected(`${visibleMonth}-01`);
      window.scrollTo(0, 0);
    } else {
      jump.current = month;
      setLimit((count) => Math.max(count, Math.ceil((monthIndex(pages, month) + 3) / 60) * 60));
    }
    setView(value);
  };
  const grid = <PhotoGrid pages={pages} children={children} store={store} limit={limit}
    onMore={() => setLimit((count) => count + 60)} openPost={open} query={searching ? query : ''} year={today.slice(0, 4)} />;
  const name = child?.nickname || child?.name || '아이';
  return <div ref={root} className="find-screen">
    {searching ? <FindSearch query={query} onQuery={(value) => { setQuery(value); reset(); }}
      childId={searchChild} children={children} onChild={(id) => { setSearchChild(id); reset(); }}
      author={author} onAuthor={chooseAuthor} onBack={() => { setSearching(false); reset(); }} /> : <>
      <FindHeader store={store} snapshot={{ ...snapshot, pages: snapshot.pages.filter((page) => page.id !== hiddenId) }} childId={activeChild} onChild={onChild}
        onSearch={() => { setSearching(true); setSearchChild(''); reset(); }} />
      <div className="find-author-row"><AuthorTabs value={author} onChange={chooseAuthor} names={{ mom: '엄마', dad: '아빠' }} /></div>
      <div ref={tabs} className="find-view-tabs" role="tablist" aria-label="기록 보기">
        {(['grid', 'calendar'] as const).map((value) => <button type="button" role="tab" key={value}
          id={`find-tab-${value}`} aria-selected={view === value} aria-controls="find-panel"
          tabIndex={view === value ? 0 : -1} aria-label={value === 'grid' ? '격자' : '달력'}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
              event.preventDefault();
              const next = event.key === 'Home' ? 'grid' : event.key === 'End' ? 'calendar' : value === 'grid' ? 'calendar' : 'grid';
              switchView(next);
              document.getElementById(`find-tab-${next}`)?.focus();
            }
          }} onClick={() => switchView(value)}><Icon name={value} /></button>)}
      </div>
    </>}
    {searching ? (query.trim() ? (pages.length ? grid : <p className="find-empty">찾는 글이 담긴 기록이 없어요</p>) : null) :
      <div id="find-panel" role="tabpanel" aria-labelledby={`find-tab-${view}`}>
        {view === 'calendar' && child ? <FindCalendar store={store} pages={pages} child={child} month={month}
          onMonth={(value) => { setMonth(value); setSelected(`${value}-01`); }} selected={selected} onSelect={setSelected} today={today} openPost={open} writeOn={writeOn} /> :
          pages.length ? grid : <p className="find-empty">{author ? `${author === 'mom' ? '엄마' : '아빠'}가 쓴 ` : ''}{name}의 기록이 아직 없어요</p>}
      </div>}
  </div>;
}
