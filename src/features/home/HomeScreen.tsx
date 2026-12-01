import { useRef, useState, useEffect } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { StoreSnapshot } from '../../data/types';
import { noteAuthor } from '../../data/migrate';
import { dayCounter, todayKey } from '../../lib/date';
import { useDarkMode } from '../../lib/usePageColorStyle';
import { Sheet } from '../../components/Sheet';
import { Icon } from '../../components/Icon';
import { sunsetArt, dandelionArt } from './artwork';
import { HomeFace } from './HomeFace';
import { ProfilePhotoSheet } from './ProfilePhotoSheet';
import { SceneSwitcher } from './SceneSwitcher';
import { applyTheme, chooseScene } from './sceneChoice';
import { crossfadeScene } from './crossfadeScene';
import { useHomePreferences } from './preferences';
import { writtenDays } from './history';
import { useScene } from './useScene';
import { useLook } from '../../lib/look';
import { ModernHome } from './ModernHome';
import '../../styles/home.css';
import { useHasNews } from '../archive/useNews';

type HomeProps = Parameters<typeof SceneHome>[0];

/** 그림 테마 = 풍경 속 얼굴(SceneHome), 모던 테마 = 아이 카드(ModernHome). */
export function HomeScreen(props: HomeProps) {
  return useLook() === 'modern' ? <ModernHome {...props} /> : <SceneHome {...props} />;
}

function SceneHome({
  store,
  snapshot,
  openPage,
  onAll,
  onCalendar,
  onSettings,
}: {
  store: DataStore;
  snapshot: StoreSnapshot;
  openPage: (date: string, childId: string, authorId?: 'dad' | 'mom') => void;
  onAll: () => void;
  onCalendar: () => void;
  onSettings: () => void;
}) {
  const scene = useRef<HTMLElement>(null);
  const news = useHasNews(snapshot, store.getCurrentMemberId());
  const dark = useDarkMode();
  const [preferences, changePreferences] = useHomePreferences();
  const fadeCleanup = useRef<() => void>(() => {});
  useEffect(() => () => fadeCleanup.current(), []);
  const [date, setDate] = useState(todayKey);
  const [menu, setMenu] = useState<string>();
  const [photo, setPhoto] = useState<string>();
  useScene(scene, dark, preferences.day, preferences.night);
  useEffect(() => {
    const update = () => setDate(todayKey());
    const timer = window.setInterval(update, 30000);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  const selected = snapshot.children.find((child) => child.id === menu);
  const photoChild = snapshot.children.find((child) => child.id === photo);
  return (
    <main
      ref={scene}
      className={`home-scene ${dark ? 'scene-night' : ''} night-${preferences.night} day-${preferences.day}`}
      aria-label="아이 선택 홈"
    >
      <div className="night-background" />
      <svg
        className="home-landscape"
        viewBox="0 0 375 812"
        preserveAspectRatio="none"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: preferences.day === 'sunset' ? sunsetArt : dandelionArt }}
      />
      <canvas className="home-sky" aria-hidden="true" />
      <p className="scene-date">
        {Number(date.slice(5, 7))}월 {Number(date.slice(8))}일
      </p>
      <div className="distant-lanterns" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} className={`distant-lantern distant-${i}`} />
        ))}
      </div>
      <SceneSwitcher
        current={dark ? preferences.night : preferences.day}
        onChoose={(choice) => {
          fadeCleanup.current();
          if (scene.current) fadeCleanup.current = crossfadeScene(scene.current);
          const next = chooseScene(choice, preferences);
          changePreferences(next.preferences);
          applyTheme(next.theme);
        }}
      />
      <div className="face-slots">
        {[...snapshot.children]
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((child) => (
            <div className="face-slot" key={child.id}>
              <HomeFace
                dayStyle={preferences.day}
                child={child}
                store={store}
                days={writtenDays(snapshot, child.id, date)}
                date={date}
                onMenu={() => setMenu(child.id)}
                onOpen={() =>
                  openPage(
                    date,
                    child.id,
                    noteAuthor(store.getCurrentMemberId(), snapshot.members),
                  )
                }
              />
            </div>
          ))}
      </div>
      <nav className="home-navigation" aria-label="기록장 메뉴">
        {(
          [
            { label: '기록', icon: 'feed', action: onAll },
            { label: '달력', icon: 'calendar', action: onCalendar },
            { label: '설정', icon: 'settings', action: onSettings },
          ] as const
        ).map((item) => (
          <button
            key={item.label}
            className={news && item.label === '기록' ? 'has-news' : undefined}
            aria-label={news && item.label === '기록' ? '기록, 새 소식 있음' : item.label}
            onClick={item.action}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      {selected && (
        <Sheet title={selected.name} onClose={() => setMenu(undefined)}>
          <div className="profile-menu">
            <p role="status">{dayCounter(selected, date)} · 최근 30일 중 {writtenDays(snapshot, selected.id, date).filter(Boolean).length}일 기록</p>
            <button
              className="primary-btn"
              disabled={store.readOnly}
              onClick={() => {
                setMenu(undefined);
                setPhoto(selected.id);
              }}
            >
              프로필 사진 바꾸기
            </button>
          </div>
        </Sheet>
      )}
      {photoChild && (
        <ProfilePhotoSheet
          child={photoChild}
          store={store}
          onClose={() => setPhoto(undefined)}
        />
      )}
    </main>
  );
}
