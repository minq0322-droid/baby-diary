import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { Child, Comment, Member, Page, Tag } from '../../data/types';
import { usePageColorStyle } from '../../lib/usePageColorStyle';
import { todayKey } from '../../lib/date';
import { StrokePreview } from '../../components/StrokePreview';
import { Icon } from '../../components/Icon';
import { PhotoCarousel } from '../../components/PhotoCarousel';
import { ProfilePortrait } from '../home/ProfilePortrait';
import { useLook } from '../../lib/look';
import { whenLabel } from './feed';

export function FeedPost({ page, child, store, tags, members, fresh, liked, hearts,
  comments, onEdit, onHeart, onComments, onDelete, expanded = false }: {
    page: Page;
    child: Child;
    store: DataStore;
    tags: Tag[];
    members: Member[];
    fresh?: boolean;
    liked: boolean;
    hearts: number;
    comments: Comment[];
    onEdit?: () => void;
    onHeart: () => void;
    onComments: () => void;
    onDelete?: () => void;
    expanded?: boolean;
  }) {
  const [pop, setPop] = useState(0);
  const [menu, setMenu] = useState(false);
  const [full, setFull] = useState(expanded);
  const [overflows, setOverflows] = useState(false);
  const prose = useRef<HTMLParagraphElement>(null);
  const lastTap = useRef(0);
  const modern = useLook() === 'modern';
  const paperStyle = usePageColorStyle(page.color ?? child.pageColor);
  const photos = page.photos.length > 0;
  const name = (id: string) => members.find((member) => member.id === id)?.displayName
    ?? (id === 'dad' ? '아빠' : id === 'mom' ? '엄마' : '가족');
  const badges = page.tagIds.map((id) => tags.find((tag) => tag.id === id)?.label).filter(Boolean);
  const latest = [...comments].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  useEffect(() => {
    if (!menu) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenu(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menu]);
  useLayoutEffect(() => {
    const element = prose.current;
    if (!element || full) return;
    const measure = () => setOverflows(element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [page.text, full, photos, modern]);
  const paperTap = () => {
    const now = performance.now();
    if (lastTap.current && now - lastTap.current < 280) {
      lastTap.current = 0;
      if (store.readOnly) return;
      if (!liked) onHeart();
      setPop((value) => value + 1);
    } else lastTap.current = now;
  };
  const body = (page.text.trim() || (!photos && page.drawing.length > 0)) && (
    <div className={`feed-body${photos ? '' : ' feed-text-only'}${!photos && !modern ? ' page-color' : ''}`}
      style={!photos && !modern ? paperStyle : undefined}>
      {!photos && page.drawing.length > 0 && (
        <StrokePreview store={store} page={page} withPhotos={false} className="feed-small-drawing" />
      )}
      {page.text.trim() && <>
        <p ref={prose} className={`feed-prose${full ? '' : ' clamped'}${!photos && !modern ? ` ${page.authorId}-writing` : ''}`}>
          {page.text.trim()}
        </p>
        {!full && overflows && <button type="button" className="feed-expand" onClick={() => setFull(true)}>더 보기</button>}
      </>}
    </div>
  );
  return (
    <article className="feed-post" data-page={page.id} aria-label={`${child.name} · ${name(page.authorId)}의 페이지`}>
      <header className="feed-writer">
        <span className="feed-avatar" aria-hidden="true">
          <ProfilePortrait child={child} store={store} />
          <i className={`feed-author-dot ${page.authorId}`} />
        </span>
        <span className="feed-who">
          <b>{child.nickname || child.name}</b>
          <span className={`feed-author ${page.authorId}`}>{name(page.authorId)}</span>
          <small>{whenLabel(page, todayKey())}</small>
          {fresh && <i className="feed-new" aria-label="새 소식" />}
        </span>
        {(onEdit || onDelete) && (
          <span className="feed-more-wrap">
            <button type="button" className="feed-more" aria-label="이 장 메뉴" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <Icon name="more" />
            </button>
            {menu && <>
              <span className="feed-menu-scrim" aria-hidden="true" onClick={() => setMenu(false)} />
              <span className="feed-menu" role="menu">
                {onEdit && <button type="button" role="menuitem" onClick={() => {
                  setMenu(false);
                  onEdit();
                }}>
                  <Icon name="edit" />고치기
                </button>}
                {onDelete && <button type="button" role="menuitem" className="danger" onClick={() => {
                  setMenu(false);
                  onDelete();
                }}>
                  <Icon name="trash" />지우기
                </button>}
              </span>
            </>}
          </span>
        )}
      </header>
      {photos && (
        <div className="feed-carousel">
          <PhotoCarousel
            photos={page.photos}
            store={store}
            label={`${child.name}의 사진, 두 번 누르면 하트`}
            onTap={paperTap}
            extra={page.drawing.length > 0 ? (
              <span className="feed-paper page-color carousel-drawing" style={paperStyle}>
                <StrokePreview store={store} page={page} withPhotos={false} className="feed-drawing" />
              </span>
            ) : undefined}
          />
          {pop > 0 && <span className="feed-pop" key={pop} aria-hidden="true"><Icon name="heartFilled" /></span>}
        </div>
      )}
      {!photos && body}
      <div className="feed-actions">
        <button type="button" className={liked ? 'on' : undefined} disabled={store.readOnly}
          aria-pressed={liked} aria-label={`하트 ${hearts}개, ${liked ? '취소' : '누르기'}`} onClick={onHeart}>
          <Icon name={liked ? 'heartFilled' : 'heart'} />{hearts > 0 && <span>{hearts}</span>}
        </button>
        <button type="button" aria-label={`댓글 ${comments.length}개, 보기`} onClick={onComments}>
          <Icon name="speech" />{comments.length > 0 && <span>{comments.length}</span>}
        </button>
        {badges.length > 0 && <span className="feed-badges">{badges.join(' · ')}</span>}
      </div>
      {photos && body}
      {latest && <button type="button" className="feed-comment" onClick={onComments}>
        <b className={latest.authorId === 'mom' || latest.authorId === 'dad' ? latest.authorId : undefined}>{name(latest.authorId)}</b> {latest.content}
      </button>}
      {comments.length > 1 && <button type="button" className="feed-all-comments" onClick={onComments}>
        댓글 {comments.length}개 모두 보기
      </button>}
    </article>
  );
}
