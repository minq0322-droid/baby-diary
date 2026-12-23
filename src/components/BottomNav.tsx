import { Icon } from './Icon';

export type Tab = '피드' | '찾기' | '설정' | '풍경';

type Props = {
  tab: Tab;
  onChange: (tab: Tab) => void;
  onWrite: () => void;
  readOnly?: boolean;
  news?: boolean;
};

export function BottomNav({ tab, onChange, onWrite, readOnly, news }: Props) {
  const item = (value: '피드' | '찾기') => (
    <button
      className={`tab${tab === value ? ' on' : ''}${news && tab !== '피드' && value === '피드' ? ' has-news' : ''}`}
      type="button"
      aria-label={news && tab !== '피드' && value === '피드' ? '피드, 새 소식 있음' : value}
      aria-current={tab === value ? 'page' : undefined}
      onClick={() => onChange(value)}
    >
      <Icon name={value === '피드' ? 'feed' : 'grid'} />
    </button>
  );
  return (
    <nav className="tabbar" aria-label="주요 메뉴">
      {item('피드')}
      {!readOnly && (
        <button type="button" className="tab-create" aria-label="새 기록 쓰기" onClick={onWrite}>
          <Icon name="plus" />
        </button>
      )}
      {item('찾기')}
    </nav>
  );
}
