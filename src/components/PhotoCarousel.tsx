// 2026-12-01 (작가): 모던 화면의 사진 — 테이프로 붙인 모양 대신 인스타그램처럼 화면 폭 가득,
// 여러 장은 옆으로 밀어 넘긴다. 첫 사진의 비율을 따르되 4:5 ~ 1.91:1 사이로(인스타그램과 같은 범위).
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { DataStore } from "../data/DataStore";
import type { Photo } from "../data/types";

const TALLEST = 4 / 5;
const WIDEST = 1.91;

export function carouselRatio(width: number, height: number): number {
  if (!width || !height) return 1;
  return Math.min(WIDEST, Math.max(TALLEST, width / height));
}

function Slide({
  photo,
  store,
  onRatio,
}: {
  photo: Photo;
  store?: DataStore;
  onRatio?: (ratio: number) => void;
}) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let active = true;
    void (
      store?.resolvePhotoThumb?.(photo.src) ??
      store?.resolvePhotoSrc?.(photo.src) ??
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
  return src ? (
    <img
      src={src}
      alt=""
      draggable={false}
      onLoad={(event) =>
        onRatio?.(
          carouselRatio(
            event.currentTarget.naturalWidth,
            event.currentTarget.naturalHeight,
          ),
        )
      }
    />
  ) : (
    <span className="carousel-loading" aria-hidden="true" />
  );
}

export function PhotoCarousel({
  photos,
  store,
  extra,
  label,
  onTap,
  onRemove,
}: {
  photos: Photo[];
  store?: DataStore;
  /** One more slide after the photos (the drawing). */
  extra?: ReactNode;
  label: string;
  onTap?: () => void;
  /** Editing only: take a photo off the page. */
  onRemove?: (id: string) => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [ratio, setRatio] = useState(1);
  const count = photos.length + (extra ? 1 : 0);
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const onScroll = () =>
      setIndex(
        Math.round(element.scrollLeft / Math.max(1, element.clientWidth)),
      );
    element.addEventListener("scroll", onScroll, { passive: true });
    return () => element.removeEventListener("scroll", onScroll);
  }, []);
  const go = (next: number) => {
    const element = track.current;
    if (!element) return;
    element.scrollTo({ left: next * element.clientWidth, behavior: "smooth" });
  };
  return (
    <div
      className="carousel"
      role="group"
      aria-roledescription="사진 넘기기"
      aria-label={label}
    >
      <div
        ref={track}
        className="carousel-track"
        style={{ aspectRatio: String(ratio) }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") go(Math.min(count - 1, index + 1));
          if (event.key === "ArrowLeft") go(Math.max(0, index - 1));
        }}
        tabIndex={count > 1 ? 0 : -1}
      >
        {photos.map((photo, position) => (
          <div
            className="carousel-slide"
            key={photo.id}
            aria-label={`${position + 1} / ${count}`}
            onClick={onTap}
          >
            <Slide
              photo={photo}
              store={store}
              onRatio={position === 0 ? setRatio : undefined}
            />
            {onRemove && (
              <button
                type="button"
                className="carousel-remove"
                aria-label={`${position + 1}번째 사진 빼기`}
                onClick={(event) => {
                  event.stopPropagation();
                  onRemove(photo.id);
                }}
              >
                ×
              </button>
            )}
          </div>
        ))}
        {extra && (
          <div
            className="carousel-slide carousel-extra"
            aria-label={`${count} / ${count}`}
            onClick={onTap}
          >
            {extra}
          </div>
        )}
      </div>
      {count > 1 && (
        <>
          {index > 0 && (
            <button
              type="button"
              className="carousel-arrow prev"
              aria-label="이전 사진"
              onClick={() => go(index - 1)}
            >
              ‹
            </button>
          )}
          {index < count - 1 && (
            <button
              type="button"
              className="carousel-arrow next"
              aria-label="다음 사진"
              onClick={() => go(index + 1)}
            >
              ›
            </button>
          )}
          <span className="carousel-count" aria-hidden="true">
            {index + 1}/{count}
          </span>
          <div className="carousel-dots" aria-hidden="true">
            {Array.from({ length: count }, (_, dot) => (
              <i key={dot} className={dot === index ? "on" : undefined} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
