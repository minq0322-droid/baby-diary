import { useEffect, useLayoutEffect, useState } from 'react';
import type { DataStore } from './data/DataStore';
import type { Page } from './data/types';
import { useStore } from './data/DataStore';
import { todayKey } from './lib/date';
import { newestSheetDraft } from './lib/draft';
import { parsePageId } from './lib/pageId';
import { BottomNav, type Tab } from './components/BottomNav';
import { HomeScreen } from './features/home/HomeScreen';
import { PageScreen } from './features/page/PageScreen';
import { Toast } from './components/Toast';
import { FeedScreen, resetFeedMemory } from './features/feed/FeedScreen';
import { PostScreen } from './features/feed/PostScreen';
import { startSheetId } from './features/feed/startSheet';
import { useDelayedDelete } from './features/feed/useDelayedDelete';
import { FindScreen, resetFindMemory } from './features/find/FindScreen';
import { SettingsScreen } from './features/settings/SettingsScreen';
import { useMemberFonts } from './features/settings/useMemberFonts';
import { MemberPicker } from './features/auth/MemberPicker';
import { SyncBanner } from './components/SyncBanner';
import { useOpenFromNotification } from './features/push/useOpenFromNotification';
import { useHasNews } from './features/archive/useNews';
import { PushInvite } from './features/push/PushInvite';
import { usePhotoPrefetch } from './features/archive/usePhotoPrefetch';

type Shell = { kind: 'shell'; tab: Tab };
type Post = { kind: 'post'; pageId: string; openComments?: boolean; returnTo: Shell };
type Screen = Shell | Post | {
  kind: 'page';
  date: string;
  childId: string;
  authorId: Page['authorId'];
  pageId?: string;
  newEntry: boolean;
  returnTo: Shell | Post;
};
const LAST_CHILD = 'yuga-last-written-child';
function lastChild(): string {
  try {
    return localStorage.getItem(LAST_CHILD) ?? '';
  } catch {
    return '';
  }
}
function rememberChild(id: string) {
  try {
    localStorage.setItem(LAST_CHILD, id);
  } catch { /* Storage may be unavailable. */ }
}

export default function App({ store, onUnsavedEdits }: {
  store: DataStore;
  onUnsavedEdits?: (dirty: boolean) => void;
}) {
  const snapshot = useStore(store);
  const [screen, setScreen] = useState<Screen>({ kind: 'shell', tab: '피드' });
  const [childId, setChildId] = useState('');
  const [savedToast, setSavedToast] = useState(false);
  const deletion = useDelayedDelete(store);
  useMemberFonts(snapshot.members, store);
  const memberId = store.getCurrentMemberId();
  const canWrite = !store.readOnly && (memberId === 'dad' || memberId === 'mom')
    && snapshot.members.find((member) => member.id === memberId)?.role !== 'reader';
  const news = useHasNews(snapshot, memberId);
  usePhotoPrefetch(store, snapshot.pages, memberId);
  useOpenFromNotification((pageId, comments) => {
    if (!parsePageId(pageId)) return;
    setScreen({ kind: 'post', pageId, openComments: comments, returnTo: { kind: 'shell', tab: '피드' } });
  });
  useEffect(() => {
    if (!savedToast) return;
    const timer = window.setTimeout(() => setSavedToast(false), 2500);
    return () => window.clearTimeout(timer);
  }, [savedToast]);

  useLayoutEffect(() => {
    if (screen.kind === 'shell' && (screen.tab === '설정' || screen.tab === '풍경')) {
      window.scrollTo(0, 0);
    }
  }, [screen]);

  const shell = (tab: Tab) => {
    if (screen.kind === 'shell' && screen.tab === tab) window.scrollTo(0, 0);
    else {
      setScreen({ kind: 'shell', tab });
    }
  };
  const source = (): Shell | Post => screen.kind === 'page' ? screen.returnTo : screen;
  const writeOn = (date: string, id: string) => {
    if (!canWrite || (memberId !== 'mom' && memberId !== 'dad')) return;
    const draft = newestSheetDraft(date, id, memberId, new Set(snapshot.pages.map((page) => page.id)));
    setScreen({
      kind: 'page', date, childId: id, authorId: memberId,
      pageId: startSheetId(snapshot.pages, date, id, memberId, draft?.page.id),
      newEntry: true, returnTo: source(),
    });
  };
  const writeToday = () => {
    const children = [...snapshot.children].sort((a, b) => a.sortOrder - b.sortOrder);
    const child = children.find((item) => item.id === lastChild()) ?? children[0];
    if (child) writeOn(todayKey(), child.id);
  };
  const openPost = (pageId: string) => setScreen({
    kind: 'post', pageId, returnTo: screen.kind === 'shell' ? screen : { kind: 'shell', tab: '피드' },
  });
  const edit = (page: Page) => {
    if (!canWrite || page.authorId !== memberId) return;
    setScreen({
      kind: 'page', date: page.date, childId: page.childId, authorId: page.authorId,
      pageId: page.id, newEntry: !snapshot.pages.some((item) => item.id === page.id), returnTo: source(),
    });
  };
  const findChild = (id: string) => {
    resetFindMemory();
    setChildId(id);
    shell('찾기');
  };
  const overlays = <><div className="feed-notices">
    <Toast message="한 장을 지웠어요" visible={!!deletion.hiddenId} onUndo={deletion.undo} />
    <Toast message="게시했어요" visible={savedToast} />
  </div><PushInvite store={store} members={snapshot.members} trigger={savedToast} />
  </>;

  if (store.preparing) return <><SyncBanner store={store} /><div className="artifact-welcome">기록장을 준비하고 있어요…</div></>;
  if (store.needsMember) return <MemberPicker store={store} members={snapshot.members} />;

  if (screen.kind === 'page') {
    const child = snapshot.children.find((item) => item.id === screen.childId);
    if (!child) return <button onClick={() => shell('피드')}>피드로 돌아가기</button>;
    const leavePage = () => setScreen(screen.returnTo);
    return <>
      <SyncBanner store={store} />
      <PageScreen
        key={`${screen.date}__${screen.childId}__${screen.authorId}__${screen.pageId ?? ''}`}
        store={store} snapshot={snapshot} child={child} date={screen.date}
        authorId={screen.authorId} pageId={screen.pageId}
        onSheet={(pageId) => setScreen({ ...screen, pageId, newEntry: !snapshot.pages.some((page) => page.id === pageId) })}
        onAuthor={(authorId) => setScreen({ ...screen, authorId, pageId: undefined })}
        startEditing
        onUnsavedEdits={onUnsavedEdits}
        onBack={leavePage}
        onDate={(date) => screen.newEntry ? writeOn(date, screen.childId) : setScreen({ ...screen, date, pageId: undefined })}
        onChild={screen.newEntry ? (id) => writeOn(screen.date, id) : undefined}
        onSaved={(pageId) => {
          rememberChild(screen.childId);
          setSavedToast(true);
          if (screen.newEntry || !snapshot.pages.some((page) => page.id === pageId)) {
            resetFeedMemory();
            setScreen({ kind: 'shell', tab: '피드' });
            window.scrollTo(0, 0);
          } else leavePage();
        }}
      />
      {overlays}
    </>;
  }
  if (screen.kind === 'post') return <>
    <SyncBanner store={store} />
    <PostScreen key={screen.pageId} store={store} snapshot={snapshot} pageId={screen.pageId}
      openComments={screen.openComments} backLabel={screen.returnTo.tab === '찾기' ? '찾기로' : '피드로'}
      onBack={() => setScreen(screen.returnTo)} onEdit={edit}
      onDelete={(id) => {
        deletion.remove(id);
        setScreen(screen.returnTo);
      }} />
    {overlays}
  </>;

  const tab = screen.tab;
  return (
    <div className={`app-shell${tab === '풍경' ? ' home-shell' : ''}`}>
      <SyncBanner store={store} />
      {tab === '피드' && <FeedScreen store={store} snapshot={snapshot} hiddenId={deletion.hiddenId}
        openPost={openPost} onEdit={edit} onDelete={deletion.remove} writeOn={writeOn}
        onChild={findChild} onSettings={() => shell('설정')} />}
      {tab === '찾기' && <FindScreen store={store} snapshot={snapshot} childId={childId} onChild={setChildId}
        hiddenId={deletion.hiddenId} openPost={openPost} writeOn={writeOn} />}
      {tab === '설정' && <SettingsScreen store={store} snapshot={snapshot} onBack={() => shell('피드')} onScene={() => shell('풍경')} />}
      {tab === '풍경' && <HomeScreen store={store} snapshot={snapshot} openPage={writeOn}
        onAll={() => shell('피드')} onCalendar={() => shell('찾기')} onSettings={() => shell('설정')} />}
      {tab !== '풍경' && <BottomNav tab={tab} news={news} readOnly={!canWrite} onWrite={writeToday} onChange={shell} />}
      {overlays}
    </div>
  );
}
