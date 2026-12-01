// 2026-12-01 (작가): 상대가 올린 사진이 너무 늦게 뜬다 → 화면용 작은 사진을 기기에 저장해 두고 다시 받지 않는다.
// 사진 경로는 올릴 때 무작위로 정해지고 바뀌지 않으므로, 경로를 열쇠로 영구 보관해도 된다.
// Cache Storage 를 못 쓰는 곳(사파리 개인 정보 보호 모드 등)에서는 이번 실행 동안만 기억한다.

const CACHE = 'yuga-photo-thumbs-v1';
const urls = new Map<string, Promise<string>>();

function cacheKey(key: string): string {
  return `${location.origin}/__photo-thumb/${encodeURIComponent(key)}`;
}

async function openCache(): Promise<Cache | null> {
  try {
    return 'caches' in window ? await caches.open(CACHE) : null;
  } catch {
    return null;
  }
}

async function store(key: string, blob: Blob): Promise<void> {
  const cache = await openCache();
  await cache
    ?.put(cacheKey(key), new Response(blob, { headers: { 'Content-Type': blob.type || 'image/jpeg' } }))
    .catch(() => undefined);
}

/** An object URL for the small copy, loading it with `load` only when this device has never seen it. */
export function cachedThumb(key: string, load: () => Promise<Blob>): Promise<string> {
  const known = urls.get(key);
  if (known) return known;
  const pending = (async () => {
    const cache = await openCache();
    const hit = await cache?.match(cacheKey(key)).catch(() => undefined);
    if (hit) return URL.createObjectURL(await hit.blob());
    const blob = await load();
    await store(key, blob);
    return URL.createObjectURL(blob);
  })();
  urls.set(key, pending);
  pending.catch(() => urls.delete(key));
  return pending;
}

/** The uploader already has the small copy: keep it so this device never downloads it. */
export function primeThumb(key: string, blob: Blob): void {
  urls.set(key, Promise.resolve(URL.createObjectURL(blob)));
  void store(key, blob);
}
