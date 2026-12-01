// 2026-12-01 (작가): 임시 보관함 — 게시하지 않은 내 장. 누르면 이어 쓰고, 지우면 5초 동안 되돌릴 수 있다(HOUSE §4).
import type { DataStore } from '../../data/DataStore';
import type { Child } from '../../data/types';
import { Sheet } from '../../components/Sheet';
import { StrokePreview } from '../../components/StrokePreview';
import { usePageColorStyle } from '../../lib/usePageColorStyle';
import { formatHeader, relativeTime } from '../../lib/date';
import type { BoxItem } from './draftBox';

function Row({ item, child, store, onOpen, onDelete }: {
  item: BoxItem;
  child?: Child;
  store: DataStore;
  onOpen: () => void;
  onDelete: () => void;
}) {
  const { page } = item;
  const style = usePageColorStyle(page.color ?? child?.pageColor ?? '#F4B9B8');
  const line = page.text.trim().split('\n')[0];
  const meta = [page.photos.length ? `사진 ${page.photos.length}장` : '', page.drawing.length ? '그림' : '']
    .filter(Boolean)
    .join(', ');
  return (
    <li className="draft-row">
      <button type="button" className="draft-open" onClick={onOpen}>
        <span className="draft-thumb page-color" style={style} aria-hidden="true">
          <StrokePreview store={store} page={page} />
        </span>
        <span className="draft-text">
          <b>
            {child?.name ?? '아이'} · {formatHeader(page.date)}
          </b>
          <span>{line || meta || '빈 장'}</span>
          <small>{relativeTime(item.savedAt)} 저장</small>
        </span>
      </button>
      <button type="button" className="text-btn" aria-label={`${child?.name ?? ''} ${formatHeader(page.date)} 임시 저장 지우기`} onClick={onDelete}>
        지우기
      </button>
    </li>
  );
}

export function DraftBoxSheet({ items, children, store, onOpen, onDelete, onClose }: {
  items: BoxItem[];
  children: Child[];
  store: DataStore;
  onOpen: (item: BoxItem) => void;
  onDelete: (item: BoxItem) => void;
  onClose: () => void;
}) {
  return (
    <Sheet title={`임시 보관함 ${items.length}`} onClose={onClose}>
      {items.length ? (
        <ul className="draft-list">
          {items.map((item) => (
            <Row
              key={item.page.id}
              item={item}
              child={children.find((child) => child.id === item.page.childId)}
              store={store}
              onOpen={() => onOpen(item)}
              onDelete={() => onDelete(item)}
            />
          ))}
        </ul>
      ) : (
        <p className="draft-empty">게시하지 않은 장이 없어요</p>
      )}
    </Sheet>
  );
}
