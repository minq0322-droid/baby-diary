import type { DataStore } from '../../data/DataStore';
import type { StoreSnapshot } from '../../data/types';
import { CommentsSheet } from '../page/CommentsSheet';

export function FeedComments({ store, snapshot, pageId, onClose }: {
  store: DataStore;
  snapshot: StoreSnapshot;
  pageId: string;
  onClose: () => void;
}) {
  return (
    <CommentsSheet
      comments={snapshot.comments.filter((item) => item.pageId === pageId)}
      reactions={snapshot.reactions.filter((item) => item.pageId === pageId)}
      members={snapshot.members}
      memberId={store.getCurrentMemberId()}
      pageId={pageId}
      readOnly={!!store.readOnly}
      onClose={onClose}
      onComment={(comment, existing) => {
        if (existing) store.updateComment(comment);
        else store.createComment(comment);
      }}
      onDelete={(id) => store.deleteComment(id)}
      onReact={() => store.toggleReaction(pageId)}
    />
  );
}
