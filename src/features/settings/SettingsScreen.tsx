import { useEffect, useState } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { Child, StoreSnapshot } from '../../data/types';
import { ageLabel, todayKey } from '../../lib/date';
import { Icon } from '../../components/Icon';
import { Sheet } from '../../components/Sheet';
import { Toast } from '../../components/Toast';
import { ChildEditSheet } from './ChildEditSheet';
import { PageColorSheet } from './PageColorSheet';
import { FontUpload } from './FontUpload';
import { BadgeManager } from './BadgeManager';
import { applyTheme, type Theme } from '../home/sceneChoice';
import { applyLook, choiceToLook, themeChoice, useLook, type ThemeChoice } from '../../lib/look';
import { ProfilePortrait } from '../home/ProfilePortrait';
import { BackupSection } from './BackupSection';
import { BookSection } from './BookSection';
import { FamilySettings } from './FamilySettings';
import { AppIconSection } from './AppIconSection';
import { NotificationSection } from './NotificationSection';

type Props = {
  store: DataStore;
  snapshot: StoreSnapshot;
  onBack: () => void;
  onScene: () => void;
};

export function SettingsScreen({ store, snapshot, onBack, onScene }: Props) {
  const [editingChild, setEditingChild] = useState<Child | null>(null);
  const [colorOpen, setColorOpen] = useState(false);
  const [badgesOpen, setBadgesOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [theme, setTheme] = useState<Theme>(
    (document.documentElement.dataset.theme as Theme) ?? 'system',
  );

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(''), 3500);
    return () => window.clearTimeout(timer);
  }, [message]);

  const look = useLook();
  const choice = themeChoice(look, theme);
  const changeChoice = (next: ThemeChoice) => {
    const target = choiceToLook(next);
    applyLook(target.look);
    if (target.theme) changeTheme(target.theme);
    else if (look === 'modern') changeTheme('system');
  };
  const changeTheme = (next: Theme) => {
    setTheme(next);
    applyTheme(next);
  };

  return (
    <div className="screen-scroll settings-screen">
      <header className="settings-top">
        <button type="button" className="round-btn" aria-label="피드로" onClick={onBack}>
          <Icon name="back" />
        </button>
        <h1 className="screen-title">설정</h1>
      </header>
      <section className="settings-group">
        <h2>아이</h2>
        <div className="settings-list">
          {snapshot.children.map((child) => (
            <button
              className="setting"
              type="button"
              key={child.id}
              disabled={store.readOnly}
              onClick={() => setEditingChild(child)}
            >
              <span className="avatar" style={{ overflow: 'hidden' }}>
                <ProfilePortrait child={child} store={store} />
              </span>
              <span>
                {child.name}
                <small>
                  {ageLabel(child, todayKey()) ||
                    '생일 또는 예정일을 설정해 주세요'}
                </small>
              </span>
              <Icon name="arrow" />
            </button>
          ))}
        </div>
      </section>
      <NotificationSection store={store} />
      <FamilySettings store={store} />
      {(store.viewerMapping || store.canSwitchMember) && (
        <section className="settings-group">
          <h2>가족</h2>
          <div className="settings-list setting-theme">
            {snapshot.members.map((member) => (
              <button
                type="button"
                key={member.id}
                disabled={store.readOnly}
                aria-pressed={store.getCurrentMemberId() === member.id}
                onClick={() => store.setCurrentMemberId(member.id)}
              >
                나는 {member.displayName}
              </button>
            ))}
          </div>
        </section>
      )}
      {look !== 'modern' && <section className="settings-group">
        <h2>페이지 색</h2>
        <button
          className="setting settings-list"
          type="button"
          disabled={store.readOnly}
          onClick={() => setColorOpen(true)}
        >
          <span>
            페이지 색
          </span>
          <span className="colors">
            {snapshot.children.map((child) => (
              <i key={child.id} style={{ background: child.pageColor }} />
            ))}
          </span>
          <Icon name="arrow" />
        </button>
      </section>}
      <section className="settings-group">
        <h2>글씨체</h2>
        <div className="settings-list">
          {snapshot.members.map((member) => (
            <FontUpload
              key={member.id}
              store={store}
              member={member}
              notify={setMessage}
            />
          ))}
        </div>
      </section>
      <section className="settings-group">
        <h2>배지 관리</h2>
        <button
          className="setting settings-list"
          type="button"
          disabled={store.readOnly}
          onClick={() => setBadgesOpen(true)}
        >
          <span>
            배지 편집<small>{snapshot.tags.filter((tag) => !tag.hidden).length}개 사용 중</small>
          </span>
          <Icon name="arrow" />
        </button>
      </section>
      <BackupSection store={store} snapshot={snapshot} notify={setMessage} />
      <BookSection store={store} snapshot={snapshot} />
      <section className="settings-group">
        <h2>화면</h2>
        <div className="settings-list setting-theme setting-look" role="group" aria-label="테마">
          {(['drawing', 'modern-day', 'modern-night'] as const).map((value) => (
            <button type="button" key={value} aria-pressed={choice === value} onClick={() => changeChoice(value)}>
              {value === 'drawing' ? '그림' : value === 'modern-day' ? '모던 낮' : '모던 밤'}
            </button>
          ))}
        </div>
        {look === 'modern' ? (
          <p className="scene-settings-hint">모던 테마는 도화지 색이 고정돼요. 고른 페이지 색은 그림 테마에서 다시 보여요.</p>
        ) : <>
        <div className="settings-list setting-theme">
          {(['system', 'light', 'dark'] as const).map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={theme === value}
              onClick={() => changeTheme(value)}
            >
              {value === 'system'
                ? '시스템'
                : value === 'light'
                  ? '라이트'
                  : '다크'}
            </button>
          ))}
        </div>
        <button type="button" className="setting settings-list" onClick={onScene}>
          <span>풍경 화면 열기</span>
          <Icon name="arrow" />
        </button>
        <p className="scene-settings-hint">풍경의 작은 해·무당벌레·별·풍등을 누르면 장면을 바꿀 수 있어요</p>
        </>}
      </section>
      {!__ARTIFACT__ && <AppIconSection />}
      {editingChild && (
        <ChildEditSheet
          child={
            snapshot.children.find((child) => child.id === editingChild.id) ??
            editingChild
          }
          store={store}
          onClose={() => setEditingChild(null)}
        />
      )}
      {colorOpen && (
        <PageColorSheet
          store={store}
          children={snapshot.children}
          onClose={() => setColorOpen(false)}
        />
      )}
      {badgesOpen && (
        <Sheet title="배지 관리" onClose={() => setBadgesOpen(false)}>
          <BadgeManager store={store} tags={snapshot.tags} />
        </Sheet>
      )}
      <Toast message={message} visible={Boolean(message)} />
    </div>
  );
}
