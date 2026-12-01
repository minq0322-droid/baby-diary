import { DiarySheet } from './DiarySheet';

// 2026-11-14: 저장하지 않고 나갈 때. 바깥·Esc 는 그대로 머문다.
// 2026-12-01 (작가): 인스타그램처럼 — 게시하지 않고 나가면 「임시 저장」 또는 「버리기」.
// 임시 저장한 장은 기록(피드) 위 임시 보관함에서 이어 쓴다. 버려도 이미 게시한 장은 그대로다.
export function LeaveSheet({ canKeep, onKeep, onDiscard, onStay }: {
  canKeep: boolean;
  onKeep: () => void;
  onDiscard: () => void;
  onStay: () => void;
}) {
  return (
    <DiarySheet title="게시하지 않고 나갈까요?" onClose={onStay} closeLabel="계속 쓰기">
      <p className="leave-note">임시 저장하면 기록의 임시 보관함에서 이어 쓸 수 있어요.</p>
      <div className="leave-choices">
        {canKeep && <button className="primary" onClick={onKeep}>임시 저장</button>}
        <button className="danger" onClick={onDiscard}>버리기</button>
      </div>
    </DiarySheet>
  );
}
