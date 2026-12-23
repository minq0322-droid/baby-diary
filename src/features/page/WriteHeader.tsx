import { Icon } from '../../components/Icon';
import { dayCounter, fromKey } from '../../lib/date';
import type { Child } from '../../data/types';
import type { SaveState } from './saveState';

export function WriteHeader({
  children,
  child,
  date,
  saving,
  disabled,
  onBack,
  onChild,
  onDate,
  onSave,
}: {
  children: Child[];
  child: Child;
  date: string;
  saving: SaveState | null;
  disabled: boolean;
  onBack: () => void;
  onChild?: (id: string) => void;
  onDate: (offset: number) => void;
  onSave: () => void;
}) {
  const weekday = '일월화수목금토'[fromKey(date).getDay()];
  return (
    <>
      <header className="write-top">
        <button className="write-back" aria-label="돌아가기" onClick={onBack}>
          <Icon name="back" />
        </button>
        <div className="write-children" role="group" aria-label="아이 고르기">
          {onChild ? (
            [...children]
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((item) => (
                <button
                  key={item.id}
                  aria-pressed={item.id === child.id}
                  onClick={() => onChild(item.id)}
                >
                  {item.nickname || item.name}
                </button>
              ))
          ) : (
            <span>{child.nickname || child.name}</span>
          )}
        </div>
        <button className="write-publish" disabled={disabled} onClick={onSave}>
          게시
        </button>
      </header>
      <div className="write-date">
        <div className="write-day">
          <button aria-label="이전 날" onClick={() => onDate(-1)}>
            ‹
          </button>
          <span>
            {Number(date.slice(5, 7))}월 {Number(date.slice(8))}일 {weekday}요일
          </span>
          <button aria-label="다음 날" onClick={() => onDate(1)}>
            ›
          </button>
        </div>
        {saving && (
          <span
            className={'draft-state ' + saving.kind}
            role={saving.kind === 'failed' ? 'alert' : 'status'}
          >
            {saving.text}
          </span>
        )}
      </div>
    </>
  );
}

export function ReadHeader({
  child,
  date,
  badgeCount,
  onBack,
  onDate,
  onBadge,
}: {
  child: Child;
  date: string;
  badgeCount: number;
  onBack: () => void;
  onDate: (offset: number) => void;
  onBadge: () => void;
}) {
  const weekday = '일월화수목금토'[fromKey(date).getDay()];
  return (
    <header className="diary-head">
      <button aria-label="홈으로 돌아가기" onClick={onBack}>
        ←
      </button>
      <div className="diary-date">
        <button aria-label="이전 날" onClick={() => onDate(-1)}>
          ‹
        </button>
        <span>
          {Number(date.slice(5, 7))}.{Number(date.slice(8))} {weekday} · {dayCounter(child, date)}
        </span>
        <button aria-label="다음 날" onClick={() => onDate(1)}>
          ›
        </button>
      </div>
      <button
        className={`badge-button${badgeCount ? ' chosen' : ''}`}
        aria-label={`배지 ${badgeCount}개, 배지 고르기`}
        onClick={onBadge}
      >
        <Icon name="star" />
        {!!badgeCount && <span className="badge-count">{badgeCount}</span>}
      </button>
    </header>
  );
}
