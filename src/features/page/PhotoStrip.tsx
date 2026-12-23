import { useEffect, useState } from 'react';
import type { DataStore } from '../../data/DataStore';
import type { Page, Photo } from '../../data/types';
import { Icon } from '../../components/Icon';
import { StrokePreview } from '../../components/StrokePreview';

function Thumbnail({ photo, store }: { photo: Photo; store: DataStore }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let active = true;
    setSrc('');
    void (
      store.resolvePhotoThumb?.(photo.src) ??
      store.resolvePhotoSrc?.(photo.src) ??
      Promise.resolve(photo.src)
    )
      .then((url) => {
        if (active) setSrc(url);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [photo.src, store]);
  return src ? <img src={src} alt="고른 사진" draggable={false} /> : null;
}

export function PhotoStrip({
  page,
  store,
  uploading,
  disabled,
  onPhoto,
  onRemove,
  onDraw,
}: {
  page: Page;
  store: DataStore;
  uploading: boolean;
  disabled: boolean;
  onPhoto: () => void;
  onRemove: (id: string) => void;
  onDraw: () => void;
}) {
  return (
    <div className="photo-strip" role="group" aria-label="사진과 그림">
      <button className="strip-add" disabled={disabled} onClick={onPhoto}>
        <Icon name="plus" /><span>사진</span>
      </button>
      {page.photos.map((photo, index) => (
        <div className="strip-photo" key={photo.id}>
          <Thumbnail photo={photo} store={store} />
          <button
            className="strip-remove"
            disabled={disabled}
            aria-label={`사진 ${index + 1} 삭제`}
            onClick={() => onRemove(photo.id)}
          >
            <span>×</span>
          </button>
        </div>
      ))}
      {uploading && (
        <span className="strip-uploading" role="status" aria-label="사진 올리는 중" />
      )}
      {page.drawing.length > 0 && (
        <button className="strip-drawing" disabled={disabled} aria-label="그림 편집" onClick={onDraw}>
          <StrokePreview page={page} withPhotos={false} />
        </button>
      )}
    </div>
  );
}
