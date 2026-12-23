import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { Child, Page } from '../../data/types';
import { tileThumb } from '../../data/tileCache';
import { Icon } from '../../components/Icon';
import { StrokePreview } from '../../components/StrokePreview';
import { usePageColorStyle } from '../../lib/usePageColorStyle';
import { monthLabels, searchExcerpt } from './find';

export function TilePhoto({ store, src, date }: { store: DataStore; src: string; date: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    let started = false;
    setUrl('');
    setFailed(false);
    const load = () => {
      if (started) return;
      started = true;
      void tileThumb(store, src).then((value) => { if (active) setUrl(value); })
        .catch(() => { if (active) setFailed(true); });
    };
    const observer = typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { load(); observer?.disconnect(); }
    }, { rootMargin: '600px' });
    if (ref.current && observer) observer.observe(ref.current);
    else load();
    return () => { active = false; observer?.disconnect(); };
  }, [store, src]);
  return <span ref={ref} className={`find-photo${failed ? ' find-photo-failed' : ''}`}>
    {url && !failed && <img src={url} alt="" decoding="async" onError={() => setFailed(true)} />}
    {failed && <span>{Number(date.slice(5, 7))}.{Number(date.slice(8))}</span>}
  </span>;
}

function Excerpt({ text, query, before }: { text: string; query: string; before?: number }) {
  return <>{searchExcerpt(text, query, 90, before).map((part, index) =>
    part.match ? <mark key={index}>{part.text}</mark> : part.text)}</>;
}

function Tile({ page, child, store, query, month, onOpen }: {
  page: Page; child: Child; store: DataStore; query: string; month: string; onOpen(): void;
}) {
  const paper = usePageColorStyle(page.color ?? child.pageColor);
  const textMatch = !!query.trim() && page.text.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
  const photo = page.photos[0];
  const author = page.authorId === 'mom' ? '엄마' : '아빠';
  return <button type="button" className={`find-tile${!photo ? ' find-text-tile' : ''}${!photo && page.drawing.length && !textMatch ? ' find-drawing-tile' : ''}`}
    style={{ ...paper, '--find-child': child.pageColor } as CSSProperties}
    data-find-month={page.date.slice(0, 7)}
    aria-label={`${Number(page.date.slice(5, 7))}월 ${Number(page.date.slice(8))}일, ${child.nickname || child.name}, ${author}, ${page.text.slice(0, 70) || (photo ? '사진 기록' : '그림 기록')}`}
    onClick={onOpen}>
    {photo ? <>
      <TilePhoto store={store} src={photo.src} date={page.date} />
      {textMatch && <span className="find-tile-caption"><span><Excerpt text={page.text} query={query} before={5} /></span></span>}
    </> : <>
      {page.drawing.length > 0 && !textMatch ? <StrokePreview page={page} withPhotos={false} /> :
        <span className="find-tile-text"><Excerpt text={page.text} query={query} /></span>}
      <small>{Number(page.date.slice(5, 7))}.{Number(page.date.slice(8))} <span className={`find-${page.authorId}`}>{author}</span></small>
    </>}
    {page.photos.length > 1 && <span className="find-stack"><Icon name="stack" /></span>}
    {month && <span className="find-tile-month">{month}</span>}
  </button>;
}

export function PhotoGrid({ pages, children, store, limit, onMore, openPost, query = '', year }: {
  pages: Page[]; children: Child[]; store: DataStore; limit: number; onMore(): void;
  openPost(id: string): void; query?: string; year: string;
}) {
  const sentinel = useRef<HTMLDivElement>(null);
  const more = useRef(onMore);
  more.current = onMore;
  useEffect(() => {
    if (!sentinel.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) more.current();
    }, { rootMargin: '600px' });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [limit, pages.length]);
  const labels = monthLabels(pages, year);
  return <>
    <div className="find-grid">
      {pages.slice(0, limit).map((page, index) => {
        const child = children.find((item) => item.id === page.childId);
        return child && <Tile key={page.id} page={page} child={child} store={store} query={query} month={labels[index]} onOpen={() => openPost(page.id)} />;
      })}
    </div>
    {limit < pages.length && <div className="find-sentinel" ref={sentinel} aria-hidden="true" />}
  </>;
}
