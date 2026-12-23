import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { Child, Page, StoreSnapshot } from '../../data/types';
import { Icon } from '../../components/Icon';
import { ColorPicker } from '../../components/ColorPicker';
import { addDays } from '../../lib/date';
import { usePageColorStyle } from '../../lib/usePageColorStyle';
import { noteAuthor } from '../../data/migrate';
import { preparePage } from '../../lib/stroke';
import { basePageId, newSheetId, sheetsFor } from '../../lib/pageId';
import { BadgeSheet } from './BadgeSheet';
import { CommentsSheet } from './CommentsSheet';
import { saveState } from './saveState';
import { DiarySheet } from './DiarySheet';
import { ParentFace } from './ParentFace';
import { DrawingArea, type DrawingAreaHandle } from './DrawingArea';
import { ReadHeader, WriteHeader } from './WriteHeader';
import { WriteTools } from './WriteTools';
import { writeNote } from './notes';
import { WritingArea } from './WritingArea';
import { getSheetAddState } from './sheetAddState';
import { decideDraft, newestSheetDraft, readDraft, type Draft } from '../../lib/draft';
import { dropDraft, keepDraft } from '../drafts/draftBox';
import { useDraftAutosave } from './useDraftAutosave';
import { DraftBanner } from './DraftBanner';
import { LeaveSheet } from './LeaveSheet';
import { useLook } from '../../lib/look';
import '../../styles/page.css';
export type PageOrigin = {
  x: number;
  y: number;
  width: number;
  height: number;
};
export function PageScreen({
  store,
  snapshot,
  child,
  date,
  authorId,
  pageId,
  onSheet,
  onAuthor,
  startEditing,
  origin,
  onUnsavedEdits,
  onBack,
  onDate,
  onChild,
  onSaved,
  openComments,
}: {
  store: DataStore;
  snapshot: StoreSnapshot;
  child: Child;
  date: string;
  authorId?: 'dad' | 'mom';
  pageId?: string;
  onSheet: (pageId: string) => void;
  onAuthor: (authorId: 'dad' | 'mom') => void;
  startEditing: boolean;
  origin?: PageOrigin;
  onUnsavedEdits?: (dirty: boolean) => void;
  onBack: () => void;
  onDate: (date: string) => void;
  onChild?: (childId: string) => void;
  onSaved: (pageId: string) => void;
  /** 2026-12-01: 댓글 알림을 누르고 들어오면 댓글 창을 바로 연다. */
  openComments?: boolean;
}) {
  const [initial] = useState(() => {
    const author =
      authorId ??
      noteAuthor(store.getCurrentMemberId() || 'dad', snapshot.members);
    const storedIds = new Set(snapshot.pages.map((item) => item.id));
    const id =
      pageId ??
      newestSheetDraft(date, child.id, author, storedIds)?.page.id ??
      sheetsFor(snapshot.pages, date, child.id, author).slice(-1)[0]?.id ??
      basePageId(date, child.id, author);
    const saved = store.getPageById(id);
    const now = new Date().toISOString();
    const blank: Page = {
      id,
      childId: child.id,
      date,
      authorId: author,
      drawing: [],
      photos: [],
      text: '',
      tagIds: [],
      createdAt: now,
      updatedAt: now,
    };
    const loading = !saved && snapshot.pages.some((page) => page.id === id);
    const draft = readDraft(id);
    const decision = loading ? 'none' : decideDraft(saved, draft);
    return {
      saved: !!saved || snapshot.pages.some((page) => page.id === blank.id),
      loading,
      page: structuredClone(saved ?? blank),
      stored: saved,
      draft,
      decision,
    };
  });
  const [page, setPage] = useState(() =>
    initial.decision === 'restore' && initial.draft ? structuredClone(initial.draft.page) : initial.page,
  );
  const baseline = useRef(initial.page);
  // What the last save (or the stored page) looked like before preparePage — 'dirty' compares against this.
  const savedSource = useRef(JSON.stringify(initial.page));
  // 2026-12-01 (작가): 「게시」를 눌러야 가족에게 보이고 알림이 간다. 그 전에는 임시 보관함(이 기기 + 서버의 내 칸).
  const [publishedNow, setPublishedNow] = useState(false);
  const [kept, setKept] = useState(false);
  const storedAt = useRef<string | null>(initial.stored?.updatedAt ?? null);
  const [loading, setLoading] = useState(initial.loading);
  const [draftNote, setDraftNote] = useState<'restored' | 'conflict' | undefined>(
    initial.decision === 'conflict' ? 'conflict' : undefined,
  );
  const otherDraft = useRef<Draft | null>(initial.decision === 'conflict' ? initial.draft : null);
  useEffect(() => {
    if (!loading) return;
    let active = true;
    void store
      .loadPage(initial.page.id)
      .then((page) => {
        if (active) {
          baseline.current = page;
          savedSource.current = JSON.stringify(page);
          storedAt.current = page.updatedAt;
          const draft = readDraft(page.id);
          const decision = decideDraft(page, draft);
          if (decision === 'restore' && draft) {
            setPage(structuredClone(draft.page));
            if (!store.readOnly) setEditing(true);
          } else {
            setPage(page);
            if (decision === 'conflict') {
              otherDraft.current = draft;
              setDraftNote('conflict');
            }
          }
          setLoading(false);
        }
      })
      .catch((reason) => {
        if (active)
          setError(
            reason instanceof Error ? reason.message : '불러오지 못했어요.',
          );
      });
    return () => {
      active = false;
    };
  }, [store, initial.page.id, loading]);
  const [editing, setEditing] = useState(
    !store.readOnly && (startEditing || !initial.saved || initial.decision === 'restore'),
  );
  const writer = store.readOnly
    ? undefined
    : noteAuthor(store.getCurrentMemberId(), snapshot.members);
  const ownPage = page.authorId === writer;
  const writing = editing && ownPage;
  const drawingArea = useRef<DrawingAreaHandle>(null);
  const savedSheets = sheetsFor(snapshot.pages, date, child.id, page.authorId);
  const currentSaved = savedSheets.some((sheet) => sheet.id === page.id);
  const sheets = currentSaved ? savedSheets : [...savedSheets, page];
  const showSheetNumbers =
    savedSheets.length >= 2 || (!currentSaved && !!pageId);
  const [drawing, setDrawing] = useState(false);
  const [sheet, setSheet] = useState<'badges' | 'palette' | 'comments' | undefined>(
    openComments ? 'comments' : undefined,
  );
  const [pending, setPending] = useState<() => void>();
  const [error, setError] = useState('');
  const [sheetHint, setSheetHint] = useState('');
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number }>();
  // Edits not yet published (게시).
  const dirty = JSON.stringify(page) !== savedSource.current;
  useEffect(() => onUnsavedEdits?.(dirty), [dirty, onUnsavedEdits]);
  useEffect(() => setKept(false), [page]);
  // Comments and hearts belong to published pages only (인스타그램처럼 게시물에만).
  const comments = snapshot.comments.filter((item) => item.pageId === page.id);
  const reactions = snapshot.reactions.filter((item) => item.pageId === page.id);
  const memberId = store.getCurrentMemberId();
  const hasContent = !!(
    page.text.trim() ||
    page.drawing.some((stroke) => stroke.color !== 'erase') ||
    page.photos.length
  );
  const canSave = ownPage && hasContent && !busy && !leaving && !loading;
  const draftSave = useDraftAutosave({
    page,
    baseUpdatedAt: storedAt.current,
    active: dirty && ownPage && !store.readOnly && !loading && !leaving,
  });
  const saving = saveState({
    dirty,
    draft: kept ? 'kept' : draftSave.status,
    sync: store.syncState,
    published: currentSaved || publishedNow,
  });
  /** 버리기: this device's and the server box's copy. The published page (if any) stays as it was. */
  const discardDraft = () => {
    draftSave.settle();
    void dropDraft(store, page.id);
    otherDraft.current = null;
    setDraftNote(undefined);
    onUnsavedEdits?.(false);
  };
  const exitTransform = origin
    ? `translate(${origin.x}px, ${origin.y}px) scale(${origin.width / window.innerWidth}, ${origin.height / window.innerHeight})`
    : 'translate(12vw, 20vh) scale(.76)';
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!origin) return;
    ref.current?.animate(
      [
        { transform: exitTransform, borderRadius: '25px', opacity: 0.6 },
        { transform: 'none', borderRadius: '0', opacity: 1 },
      ],
      { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  }, [exitTransform, origin]);
  useEffect(() => {
    if (!dirty) return;
    const guard = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [dirty]);
  const exit = (action: () => void) => {
    if (leaving) return;
    setLeaving(true);
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !ref.current
    ) {
      action();
      return;
    }
    let ran = false;
    const run = () => {
      if (ran) return;
      ran = true;
      action();
    };
    const animation = ref.current.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: exitTransform, borderRadius: '25px', opacity: 0 },
      ],
      { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' },
    );
    void animation.finished.then(run, run);
    window.setTimeout(run, 400);
  };
  const navigate = (action: () => void) => {
    if (busy) {
      setError('사진을 붙이고 있어요. 잠시 기다려 주세요.');
      return;
    }
    if (dirty && ownPage && !store.readOnly) setPending(() => action);
    else action();
  };
  /** 게시: the page reaches the family (and their notifications) now; its draft is cleared. */
  const publish = () => {
    if (!canSave) return undefined;
    try {
      const saved = preparePage({
        ...page,
        updatedAt: new Date().toISOString(),
      });
      store.savePage(saved);
      baseline.current = saved;
      savedSource.current = JSON.stringify(page);
      setPublishedNow(true);
      storedAt.current = saved.updatedAt;
      draftSave.settle();
      void dropDraft(store, saved.id);
      otherDraft.current = null;
      setDraftNote(undefined);
      onUnsavedEdits?.(false);
      return saved;
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : '게시하지 못했어요. 다시 시도해 주세요.',
      );
      return undefined;
    }
  };
  const save = () => {
    const saved = publish();
    if (saved) exit(() => onSaved(saved.id));
  };
  /** 임시 저장: keep it in the box (this device + the writer's own server box). Nobody else sees it. */
  const keep = async (quiet = false) => {
    if (!dirty || !hasContent || store.readOnly || !ownPage) return true;
    try {
      await keepDraft(store, page, storedAt.current);
      setKept(true);
      if (!quiet) setSheetHint('임시 보관함에 저장했어요');
      return true;
    } catch (reason) {
      if (!quiet)
        setError(reason instanceof Error ? reason.message : '임시 저장하지 못했어요. 다시 눌러 주세요.');
      return false;
    }
  };
  // 2026-12-01 (작가: "자동 저장 횟수를 줄이자"): 이 기기에는 바로바로(useDraftAutosave),
  // 서버의 내 칸에는 손을 멈추고 30초 뒤와 앱을 내릴 때만 쓴다. 가족에게는 「게시」 때만 보인다.
  const keepQuietly = useRef(() => {});
  keepQuietly.current = () => {
    if (dirty && canSave && editing && !kept) void keep(true);
  };
  useEffect(() => {
    if (!dirty || !canSave || !editing || store.readOnly) return;
    const timer = window.setTimeout(() => keepQuietly.current(), 30_000);
    return () => window.clearTimeout(timer);
  }, [page, dirty, canSave, editing, store.readOnly]);
  useEffect(() => {
    const hidden = () => {
      if (document.visibilityState === 'hidden') keepQuietly.current();
    };
    const gone = () => keepQuietly.current();
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', gone);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', gone);
    };
  }, []);
  // A draft kept on another device (or before this phone dropped it) opens where it was left.
  useEffect(() => {
    if (loading || store.readOnly || !store.loadPageDraft || initial.decision !== 'none') return;
    if (page.authorId !== writer) return;
    let active = true;
    void store
      .loadPageDraft(page.id)
      .then((draft) => {
        if (!active || !draft) return;
        const live = store.getPageById(draft.id);
        if (live && live.updatedAt > draft.updatedAt) return;
        setPage((current) => (JSON.stringify(current) === savedSource.current ? structuredClone(draft) : current));
        setEditing(true);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [loading]); // eslint-disable-line react-hooks/exhaustive-deps
  const sheetAddState = getSheetAddState({
    ownPage,
    readOnly: !!store.readOnly,
    currentSaved,
    dirty,
    hasContent,
  });
  const addSheet = () => {
    if (busy || leaving || loading) return;
    if (sheetAddState === 'blank') {
      setSheetHint('이 장을 먼저 써 주세요');
      return;
    }
    // 지금 장은 게시하지 않고 임시 보관함에 두고 새 장으로 간다.
    const next = newSheetId(date, child.id, page.authorId);
    if (sheetAddState !== 'save-first') {
      onSheet(next);
      return;
    }
    void keep(true).then((ok) => {
      if (!ok) return;
      draftSave.settle();
      onSheet(next);
    });
  };
  // 모던 테마: 그림 얼굴 대신 글자, 도화지 색은 테마 색으로 고정이라 색 고르기 없음.
  const look = useLook();
  return (
    <div
      ref={ref}
      className={`diary page-color${drawing ? ' is-drawing' : ''}${writing ? ' is-writing' : ''}`}
      style={usePageColorStyle(page.color ?? child.pageColor)}
    >
      <div
        className="diary-content"
        aria-busy={busy}
        onTouchStart={(event) => {
          if (
            drawing || writing ||
            (event.target as HTMLElement).closest(
              'textarea, button, input, .polaroid',
            )
          )
            return;
          const touch = event.touches[0];
          swipe.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={(event) => {
          const start = swipe.current;
          swipe.current = undefined;
          if (!start || drawing || writing) return;
          const touch = event.changedTouches[0];
          const dx = touch.clientX - start.x;
          if (
            Math.abs(dx) < 70 ||
            Math.abs(dx) < Math.abs(touch.clientY - start.y) * 1.5
          )
            return;
          const author = dx < 0 ? 'dad' : 'mom';
          if (author !== page.authorId) navigate(() => onAuthor(author));
        }}
      >
        {writing ? (
          <WriteHeader
            children={snapshot.children}
            child={child}
            date={date}
            saving={saving}
            disabled={store.readOnly || !canSave || (!dirty && currentSaved)}
            onBack={() => navigate(() => exit(onBack))}
            onChild={onChild ? (id) => navigate(() => onChild(id)) : undefined}
            onDate={(offset) => navigate(() => onDate(addDays(date, offset)))}
            onSave={save}
          />
        ) : (
          <ReadHeader
            child={child}
            date={date}
            badgeCount={page.tagIds.length}
            onBack={() => navigate(() => exit(onBack))}
            onDate={(offset) => navigate(() => onDate(addDays(date, offset)))}
            onBadge={() => setSheet('badges')}
          />
        )}
        {!writing && (
          <div className="parent-pages" role="group" aria-label="부모별 페이지">
            {(['mom', 'dad'] as const).map((author) => (
              <button
                key={author}
                aria-label={author === 'mom' ? '엄마 페이지' : '아빠 페이지'}
                aria-pressed={page.authorId === author}
                onClick={() => navigate(() => onAuthor(author))}
              >
                {look === 'modern' ? (author === 'mom' ? '엄마의 페이지' : '아빠의 페이지') : <ParentFace author={author} />}
              </button>
            ))}
          </div>
        )}
        {(!writing || savedSheets.length > 0) && (
          <div className="page-sheets" role="group" aria-label="이 날의 장">
            {(writing || showSheetNumbers) &&
              sheets.map((sheet, index) => (
                <button
                  key={sheet.id}
                  aria-label={`${index + 1}번째 장`}
                  aria-pressed={sheet.id === page.id}
                  onClick={() => navigate(() => onSheet(sheet.id))}
                >
                  {index + 1}
                </button>
              ))}
            {ownPage && !store.readOnly && (
              <button
                aria-label="한 장 더 쓰기"
                aria-disabled={busy || leaving || loading || sheetAddState === 'blank'}
                className="add-sheet-button"
                onClick={addSheet}
              >
                ＋ 한 장 더
              </button>
            )}
            {!writing && ownPage && !store.readOnly && saving && (
              <span className={'draft-state ' + saving.kind} role={saving.kind === 'failed' ? 'alert' : 'status'}>
                {saving.text}
              </span>
            )}
          </div>
        )}
        {draftNote && ownPage && !store.readOnly && (
          <DraftBanner
            kind={draftNote}
            onDiscard={() => {
              if (draftNote === 'restored') setPage(structuredClone(baseline.current));
              discardDraft();
            }}
            onShowDraft={() => {
              const draft = otherDraft.current;
              if (!draft) return;
              setPage(structuredClone({ ...draft.page, updatedAt: baseline.current.updatedAt }));
              otherDraft.current = null;
              setDraftNote('restored');
            }}
          />
        )}
        <DrawingArea
          ref={drawingArea}
          compact={writing && !drawing}
          page={{ ...page, color: page.color ?? child.pageColor }}
          store={store}
          editing={editing && ownPage && !busy && !leaving && !loading}
          onChange={(next) => setPage({ ...next, color: page.color })}
          onError={setError}
          onBusy={setBusy}
          onDrawing={setDrawing}
        />
        {!ownPage && !hasContent && !loading && (
          <p className="diary-hint">
            {page.authorId === 'mom' ? '엄마' : '아빠'}가 아직 안 썼어요
          </p>
        )}
        <WritingArea
          name={child.name}
          notes={[
            {
              id: page.id,
              authorId: page.authorId,
              text: page.text,
              createdAt: page.createdAt,
              updatedAt: page.updatedAt,
            },
          ]}
          editing={editing && ownPage && !leaving && !loading}
          writer={writer}
          onText={(text) => {
            if (writer)
              setPage(writeNote(page, writer, text, new Date().toISOString()));
          }}
        />
        {sheetHint && <p className="diary-hint" role="status">{sheetHint}</p>}
        {error && (
          <p className="diary-error" role="alert">
            {error}
            <button aria-label="안내 닫기" onClick={() => setError('')}>
              ×
            </button>
          </p>
        )}
        {writing ? !drawing && (
          <WriteTools
            count={page.tagIds.length}
            palette={look !== 'modern'}
            disabled={busy || leaving || loading}
            keepDisabled={!dirty || !canSave || kept}
            onPhoto={() => drawingArea.current?.pickPhoto()}
            onBadge={() => setSheet('badges')}
            onDraw={() => drawingArea.current?.startDrawing()}
            onPalette={() => setSheet('palette')}
            onKeep={() => void keep()}
          />
        ) : (
          <footer className="diary-bottom">
            {currentSaved ? (
              <button
                className="comment-button"
                aria-label={`댓글 ${comments.length}개`}
                onClick={() => setSheet('comments')}
              >
                <Icon name="speech" /> {comments.length}
              </button>
            ) : (
              <span className="comment-button" aria-hidden="true" />
            )}
            <button
              className="oval"
              disabled={store.readOnly || !ownPage || (editing && (!canSave || (!dirty && currentSaved)))}
              onClick={editing ? save : () => setEditing(true)}
            >
              <span>{editing ? '게시' : '수정'}</span>
            </button>
            <span className="page-palette" aria-hidden="true" />
          </footer>
        )}
      </div>
      {sheet === 'badges' && (
        <BadgeSheet
          tags={snapshot.tags}
          selected={page.tagIds}
          readOnly={!editing || !ownPage || loading}
          onChange={(tagIds) => setPage({ ...page, tagIds })}
          onClose={() => setSheet(undefined)}
        />
      )}
      {sheet === 'palette' && (
        <DiarySheet title="페이지 색" onClose={() => setSheet(undefined)}>
          <ColorPicker
            viewerId={memberId}
            value={page.color ?? child.pageColor}
            onChange={(color) => setPage({ ...page, color })}
          />
        </DiarySheet>
      )}
      {sheet === 'comments' && currentSaved && (
        <CommentsSheet
          comments={comments}
          reactions={reactions}
          members={snapshot.members}
          memberId={memberId}
          pageId={page.id}
          readOnly={!!store.readOnly}
          onClose={() => setSheet(undefined)}
          onComment={(comment, existing) => {
            if (existing) store.updateComment(comment);
            else store.createComment(comment);
          }}
          onDelete={(id) => store.deleteComment(id)}
          onReact={() => store.toggleReaction(page.id, memberId)}
        />
      )}
      {pending && (
        <LeaveSheet
          canKeep={hasContent && !busy}
          onStay={() => setPending(undefined)}
          onKeep={() => {
            const action = pending;
            setPending(undefined);
            void keep(true).then((ok) => {
              if (!ok) {
                setError('임시 저장하지 못했어요. 이 기기에는 남아 있어요.');
                return;
              }
              draftSave.settle();
              onUnsavedEdits?.(false);
              action();
            });
          }}
          onDiscard={() => {
            const action = pending;
            setPending(undefined);
            discardDraft();
            action();
          }}
        />
      )}
    </div>
  );
}
