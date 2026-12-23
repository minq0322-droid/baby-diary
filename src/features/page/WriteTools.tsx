import { Icon } from '../../components/Icon';

export function WriteTools({
  count,
  palette,
  disabled,
  keepDisabled,
  onPhoto,
  onBadge,
  onDraw,
  onPalette,
  onKeep,
}: {
  count: number;
  palette: boolean;
  disabled: boolean;
  keepDisabled: boolean;
  onPhoto: () => void;
  onBadge: () => void;
  onDraw: () => void;
  onPalette: () => void;
  onKeep: () => void;
}) {
  return (
    <footer className="write-tools">
      <button disabled={disabled} onClick={onPhoto}>
        <Icon name="photo" />사진
      </button>
      <button
        disabled={disabled}
        onClick={onBadge}
        aria-label={`배지 ${count}개, 배지 고르기`}
      >
        <Icon name="star" />배지{count > 0 && <span>{count}</span>}
      </button>
      <button disabled={disabled} onClick={onDraw}>
        <Icon name="pen" />그림
      </button>
      {palette && (
        <button disabled={disabled} aria-label="페이지 색 고르기" onClick={onPalette}>
          <Icon name="palette" />
        </button>
      )}
      <button className="write-keep" disabled={keepDisabled} onClick={onKeep}>
        임시 저장
      </button>
    </footer>
  );
}
