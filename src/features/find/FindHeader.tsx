import { useState } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { StoreSnapshot } from '../../data/types';
import { Icon } from '../../components/Icon';
import { Sheet } from '../../components/Sheet';
import { dayCounter, todayKey } from '../../lib/date';
import { ProfilePortrait } from '../home/ProfilePortrait';
import { ProfilePhotoSheet } from '../home/ProfilePhotoSheet';
import { writtenDays } from '../home/history';

export function FindHeader({ store, snapshot, childId, onChild, onSearch }: {
  store: DataStore; snapshot: StoreSnapshot; childId: string;
  onChild(id: string): void; onSearch(): void;
}) {
  const [menu, setMenu] = useState(false);
  const [photo, setPhoto] = useState(false);
  const child = snapshot.children.find((item) => item.id === childId);
  const pages = snapshot.pages.filter((page) => page.childId === childId);
  return <>
    <header className="find-bar">
      <h1>찾기</h1>
      <button type="button" className="find-round" aria-label="글 검색" onClick={onSearch}><Icon name="search" /></button>
    </header>
    {child && <div className="find-profile">
      <button type="button" className="find-portrait" aria-label={`${child.name} 프로필 메뉴`} onClick={() => setMenu(true)}>
        <ProfilePortrait child={child} store={store} />
      </button>
      <div className="find-profile-info"><h2>{child.nickname || child.name}</h2>
        <small>기록 {pages.length} · 사진 {pages.reduce((sum, page) => sum + page.photos.length, 0)}</small>
      </div>
      <div className="find-other-kids">
        {snapshot.children.filter((item) => item.id !== childId).map((item) => <button key={item.id} type="button" aria-label={`${item.nickname || item.name}로 전환`} onClick={() => onChild(item.id)}>
          <span className="find-portrait"><ProfilePortrait child={item} store={store} /></span>
          <small>{item.nickname || item.name}</small>
        </button>)}
      </div>
    </div>}
    {child && menu && <Sheet title={child.nickname || child.name} onClose={() => setMenu(false)}>
      <div className="find-profile-menu">
        <p>{dayCounter(child, todayKey())}</p>
        <p>최근 30일 중 {writtenDays(snapshot, child.id, todayKey()).filter(Boolean).length}일 기록</p>
        <button type="button" className="primary-btn" disabled={store.readOnly} onClick={() => { setMenu(false); setPhoto(true); }}>프로필 사진 바꾸기</button>
      </div>
    </Sheet>}
    {child && photo && <ProfilePhotoSheet child={child} store={store} onClose={() => setPhoto(false)} />}
  </>;
}
