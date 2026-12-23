import { useMemo, type CSSProperties } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { Child, Page } from '../../data/types';
import { Icon } from '../../components/Icon';
import { StrokePreview } from '../../components/StrokePreview';
import { formatHeader } from '../../lib/date';
import { calendarCells, shiftMonth } from './find';
import { TilePhoto } from './PhotoGrid';

export function FindCalendar({ store, pages, child, month, onMonth, selected, onSelect, today, openPost, writeOn }: {
  store: DataStore; pages: Page[]; child: Child; month: string; onMonth(month: string): void;
  selected: string; onSelect(date: string): void; today: string;
  openPost(id: string): void; writeOn(date: string, childId: string): void;
}) {
  const cells = useMemo(() => calendarCells(month, pages), [month, pages]);
  const dayPages = pages.filter((page) => page.date === selected);
  return <div className="find-calendar" style={{ '--find-child': child.pageColor } as CSSProperties}>
    <div className="find-calendar-head">
      <button type="button" aria-label="이전 달" onClick={() => onMonth(shiftMonth(month, -1))}><Icon name="back" /></button>
      <h2>{month.slice(0, 4)}년 {Number(month.slice(5))}월</h2>
      <button type="button" aria-label="다음 달" disabled={month >= today.slice(0, 7)} onClick={() => onMonth(shiftMonth(month, 1))}><Icon name="arrow" /></button>
    </div>
    <div className="find-week" aria-hidden="true">{Array.from('일월화수목금토').map((day) => <span key={day}>{day}</span>)}</div>
    <div className="find-calendar-grid">
      {cells.map((cell) => cell.inMonth ? <button key={cell.date} type="button"
        className={`find-day${cell.pages.length ? ' has-record' : ''}${cell.photo ? ' has-photo' : ''}${cell.date === selected ? ' is-selected' : ''}${cell.date === today ? ' is-today' : ''}`}
        aria-label={`${formatHeader(cell.date)}, 기록 ${cell.pages.length}장`}
        aria-pressed={cell.date === selected} aria-current={cell.date === today ? 'date' : undefined}
        onClick={() => onSelect(cell.date)}>
        {cell.photo && <TilePhoto store={store} src={cell.photo.src} date={cell.date} />}
        <span className="find-day-number">{Number(cell.date.slice(8))}</span>
      </button> : <span key={cell.date} />)}
    </div>
    <section className="find-day-list" aria-label="고른 날 기록">
      <h2>{formatHeader(selected)}</h2>
      {dayPages.map((page) => <button type="button" className="find-day-entry" key={page.id} onClick={() => openPost(page.id)}>
        <span className="find-day-thumb">
          {page.photos[0] ? <TilePhoto store={store} src={page.photos[0].src} date={page.date} /> : <StrokePreview page={page} withPhotos={false} />}
        </span>
        <span className="find-day-copy"><strong className={`find-${page.authorId}`}>{page.authorId === 'mom' ? '엄마' : '아빠'}</strong><span>{page.text || (page.photos.length ? '사진 기록' : '그림 기록')}</span></span>
      </button>)}
      {!dayPages.length && <p className="find-empty-day">아직 기록이 없어요</p>}
      {!store.readOnly && selected <= today && <button type="button" className="find-write" onClick={() => writeOn(selected, child.id)}>이 날 기록 쓰기</button>}
    </section>
  </div>;
}
