import { useEffect, useRef, useState } from 'react';
import type { DataStore } from './data/DataStore';
import { useStore } from './data/DataStore';
import { todayKey } from './lib/date';
import { BottomNav, type Tab } from './components/BottomNav';
import { HomeScreen } from './features/home/HomeScreen';
import { PageScreen, type PageOrigin } from './features/page/PageScreen';
import { Toast } from './components/Toast';
import { ArchiveScreen } from './features/archive/ArchiveScreen';
import { CalendarScreen } from './features/calendar/CalendarScreen';
import { SettingsScreen } from './features/settings/SettingsScreen';
import { useMemberFonts } from './features/settings/useMemberFonts';
import { MemberPicker } from './features/auth/MemberPicker';
import { SyncBanner } from './components/SyncBanner';
import { parsePageId } from './lib/pageId';
import { useOpenFromNotification } from './features/push/useOpenFromNotification';
import { useHasNews } from './features/archive/useNews';
import { PushInvite } from './features/push/PushInvite';
import { usePhotoPrefetch } from './features/archive/usePhotoPrefetch';

type Screen =
  | { kind: 'shell'; tab: Tab }
  | {
      kind: 'page';
      date: string;
      childId: string;
      authorId?: 'dad' | 'mom';
      pageId?: string;
      editing: boolean;
      origin?: PageOrigin;
      openComments?: boolean;
    };

export default function App({
  store,
  onUnsavedEdits,
}: {
  store: DataStore;
  onUnsavedEdits?: (dirty: boolean) => void;
}) {
  const snapshot = useStore(store);
  const [date, setDate] = useState(todayKey);
  const [screen, setScreen] = useState<Screen>({ kind: 'shell', tab: '홈' });
  const [savedToast, setSavedToast] = useState(false);
  const source = useRef<{ origin?: PageOrigin; editing: boolean }>({
    editing: false,
  });
  // 기록(피드)에서 연 장은 기록으로 돌아간다.
  const back = useRef<Tab>('홈');
  useMemberFonts(snapshot.members, store);
  const news = useHasNews(snapshot, store.getCurrentMemberId());
  usePhotoPrefetch(store, snapshot.pages, store.getCurrentMemberId());
  useOpenFromNotification((pageId, comments) => {
    const target = parsePageId(pageId);
    if (!target) return;
    back.current = '홈';
    setScreen({ kind: 'page', ...target, pageId, editing: false, openComments: comments });
  });
  useEffect(() => {
    if (!savedToast) return;
    const timer = window.setTimeout(() => setSavedToast(false), 2500);
    return () => window.clearTimeout(timer);
  }, [savedToast]);

  if (store.preparing)
    return (
      <>
        <SyncBanner store={store} />
        <div className="artifact-welcome">기록장을 준비하고 있어요…</div>
      </>
    );
  if (store.needsMember)
    return <MemberPicker store={store} members={snapshot.members} />;

  const openPage = (
    nextDate: string,
    childId: string,
    authorId?: 'dad' | 'mom',
    pageId?: string,
  ) => {
    back.current = screen.kind === 'shell' ? screen.tab : back.current;
    setScreen({
      kind: 'page',
      date: nextDate,
      childId,
      authorId,
      pageId,
      ...source.current,
    });
  };
  const leavePage = () => setScreen({ kind: 'shell', tab: back.current === '기록' ? '기록' : '홈' });
  const goHome = () => setScreen({ kind: 'shell', tab: '홈' });

  if (screen.kind === 'page') {
    const child = snapshot.children.find((item) => item.id === screen.childId);
    if (!child) return <button onClick={goHome}>홈으로 돌아가기</button>;
    return (
      <>
        <SyncBanner store={store} />
        <PageScreen
          key={`${screen.date}__${screen.childId}__${screen.authorId ?? store.getCurrentMemberId()}__${screen.pageId ?? ''}`}
          store={store}
          snapshot={snapshot}
          child={child}
          date={screen.date}
          authorId={screen.authorId}
          pageId={screen.pageId}
          onSheet={(pageId) =>
            setScreen({ ...screen, pageId, origin: undefined, openComments: undefined })
          }
          onAuthor={(authorId) =>
            setScreen({ ...screen, authorId, pageId: undefined, origin: undefined, openComments: undefined })
          }
          startEditing={screen.editing}
          origin={screen.origin}
          openComments={screen.openComments}
          onUnsavedEdits={onUnsavedEdits}
          onBack={leavePage}
          onDate={(nextDate) =>
            setScreen({ ...screen, date: nextDate, pageId: undefined, origin: undefined, openComments: undefined })
          }
          onSaved={() => {
            setDate(screen.date);
            setSavedToast(true);
            leavePage();
          }}
        />
      </>
    );
  }

  const tab = screen.tab;
  return (
    <div
      className={`app-shell${screen.kind === 'shell' && screen.tab === '홈' ? ' home-shell' : ''}`}
      onClickCapture={(event) => {
        const card = (event.target as HTMLElement).closest(
          '.kid-card, .page-card, .home-face, .feed-paper, .feed-memory',
        );
        if (!card) return;
        const rect = card.getBoundingClientRect();
        source.current = {
          editing:
            card.classList.contains('kid-card') ||
            card.classList.contains('home-face'),
          origin: {
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height,
          },
        };
      }}
    >
      <SyncBanner store={store} />
      {tab === '기록' && (
        <ArchiveScreen store={store} snapshot={snapshot} openPage={openPage} onBack={goHome} />
      )}
      {tab !== '기록' && (
        <>
          {tab === '홈' && (
            <HomeScreen
              store={store}
              snapshot={snapshot}
              openPage={openPage}
              onCalendar={() => setScreen({ kind: 'shell', tab: '달력' })}
              onSettings={() => setScreen({ kind: 'shell', tab: '설정' })}
              onAll={() => setScreen({ kind: 'shell', tab: '기록' })}
            />
          )}
          {tab === '달력' && (
            <CalendarScreen
              store={store}
              snapshot={snapshot}
              openPage={openPage}
              date={date}
              setDate={setDate}
            />
          )}
          {tab === '설정' && (
            <SettingsScreen store={store} snapshot={snapshot} />
          )}
        </>
      )}
      {tab !== '홈' && (
        <BottomNav
          tab={tab}
          news={news}
          onChange={(nextTab) => setScreen({ kind: 'shell', tab: nextTab })}
        />
      )}
      <Toast message="저장했어요" visible={savedToast} />
      <PushInvite store={store} members={snapshot.members} trigger={savedToast} />
    </div>
  );
}
