import { useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import type { Comment, Member, Reaction } from '../../data/types';
import { DiarySheet } from './DiarySheet';
import { clockLabel } from '../archive/feed';

// 2026-12-01 (작가): 댓글은 카카오톡처럼 — 내 댓글은 오른쪽 말풍선, 가족 댓글은 이름과 함께 왼쪽, 시간은 작게.
// 인스타그램처럼 입력칸 오른쪽 「게시」 한 번이면 바로 올라가고 창은 열린 채로 둔다(등록 → 완료 두 번 누르지 않게).
// 내 댓글을 누르면 아래에 「수정 · 삭제」, 고친 댓글에는 「수정됨」.
export function CommentsSheet({ comments, reactions, members, memberId, pageId, readOnly, onComment, onDelete, onReact, onClose }: {
  comments: Comment[];
  reactions: Reaction[];
  members: Member[];
  memberId: string;
  pageId: string;
  readOnly: boolean;
  onComment: (comment: Comment, existing: boolean) => void;
  onDelete: (id: string) => void;
  onReact: () => void;
  onClose: () => void;
}) {
  const [text, setText] = useState('');
  const [selected, setSelected] = useState<string>();
  const [editing, setEditing] = useState<Comment>();
  const input = useRef<HTMLInputElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const liked = reactions.some((item) => item.memberId === memberId);
  const name = (id: string) => members.find((member) => member.id === id)?.displayName ?? '가족';
  const submit = () => {
    const content = text.trim();
    if (!content || readOnly) return;
    const now = new Date().toISOString();
    if (editing) {
      if (content !== editing.content) onComment({ ...editing, content, updatedAt: now }, true);
    } else {
      onComment({ id: crypto.randomUUID(), pageId, content, authorId: memberId, createdAt: now, updatedAt: now }, false);
      window.setTimeout(() => thread.current?.lastElementChild?.scrollIntoView({ block: 'end' }), 50);
    }
    setText('');
    setEditing(undefined);
    setSelected(undefined);
  };
  const startEdit = (comment: Comment) => {
    setEditing(comment);
    setSelected(undefined);
    setText(comment.content);
    input.current?.focus();
  };
  const cancelEdit = () => {
    setEditing(undefined);
    setText('');
  };
  return (
    <DiarySheet title="댓글" onClose={onClose} closeLabel="닫기">
      {comments.length > 0 ? (
        <div className="comment-thread" ref={thread}>
          {[...comments]
            .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
            .map((comment) => {
              const member = members.find((item) => item.id === comment.authorId);
              const mine = comment.authorId === memberId;
              const edited = comment.updatedAt > comment.createdAt;
              const open = selected === comment.id;
              return (
                <div key={comment.id} className={`diary-comment ${mine ? 'mine' : 'theirs'} ${member?.color ?? 'dad'}-writing`}>
                  {!mine && <span className="comment-author">{name(comment.authorId)}</span>}
                  <button
                    type="button"
                    className="comment-bubble"
                    aria-pressed={open || editing?.id === comment.id}
                    aria-label={mine && !readOnly ? `${comment.content}, 눌러서 수정이나 삭제` : undefined}
                    disabled={readOnly || !mine}
                    onClick={() => setSelected(open ? undefined : comment.id)}
                  >
                    {comment.content}
                  </button>
                  <span className="comment-time">
                    {clockLabel(comment.createdAt)}
                    {edited && ' · 수정됨'}
                  </span>
                  {open && (
                    <span className="comment-actions">
                      <button type="button" onClick={() => startEdit(comment)}>
                        수정
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => {
                          onDelete(comment.id);
                          setSelected(undefined);
                        }}
                      >
                        삭제
                      </button>
                    </span>
                  )}
                </div>
              );
            })}
        </div>
      ) : (
        <p className="diary-hint">아직 댓글이 없어요</p>
      )}
      <button className="heart-toggle" disabled={readOnly} aria-pressed={liked} onClick={onReact}>
        <Icon name={liked ? 'heartFilled' : 'heart'} />{' '}
        {reactions.map((reaction) => name(reaction.memberId)).join(', ') || '마음 남기기'}
      </button>
      {!readOnly && (
        <>
          {editing && (
            <p className="comment-editing">
              댓글 수정 중
              <button type="button" onClick={cancelEdit}>
                취소
              </button>
            </p>
          )}
          <form
            className="comment-form"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <input
              ref={input}
              aria-label={editing ? '댓글 고치기' : '댓글 달기'}
              placeholder="댓글 달기…"
              value={text}
              enterKeyHint="send"
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && event.nativeEvent.isComposing) event.preventDefault();
                if (event.key === 'Escape' && editing) cancelEdit();
              }}
            />
            <button className="comment-post" disabled={!text.trim()}>
              {editing ? '저장' : '게시'}
            </button>
          </form>
        </>
      )}
    </DiarySheet>
  );
}
