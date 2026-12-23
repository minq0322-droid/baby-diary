import type { DataStore } from './DataStore';
import { cachedThumb } from './photoCache';

export function squareCrop(width: number, height: number) {
  const size = Math.min(width, height);
  return { x: (width - size) / 2, y: (height - size) / 2, size };
}

/** FIFO scheduler; no browser state is needed to exercise the concurrency limit. */
export function createQueue(concurrency: number) {
  if (!Number.isInteger(concurrency) || concurrency < 1) throw new RangeError('concurrency');
  let active = 0;
  const waiting: (() => void)[] = [];
  return function enqueue<T>(task: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const run = () => {
        active++;
        void Promise.resolve().then(task).then(resolve, reject).finally(() => {
          active--;
          waiting.shift()?.();
        });
      };
      if (active < concurrency) run();
      else waiting.push(run);
    });
  };
}

const enqueue = createQueue(3);
const pendingByStore = new WeakMap<DataStore, Map<string, Promise<string>>>();

export function tileThumb(store: DataStore, src: string): Promise<string> {
  let pending = pendingByStore.get(store);
  if (!pending) {
    pending = new Map();
    pendingByStore.set(store, pending);
  }
  const known = pending.get(src);
  if (known) return known;
  const result = makeTile(store, src);
  pending.set(src, result);
  void result.finally(() => pending.delete(src));
  return result;
}

async function makeTile(store: DataStore, src: string): Promise<string> {
  let original = src;
  try {
    return await cachedThumb('tile/' + src, () => enqueue(async () => {
      original = await (store.resolvePhotoThumb?.(src) ??
        store.resolvePhotoSrc?.(src) ?? Promise.resolve(src));
      if (typeof createImageBitmap !== 'function') throw new Error('bitmap unavailable');
      const response = await fetch(original);
      if (!response.ok) throw new Error('photo unavailable');
      const bitmap = await createImageBitmap(await response.blob());
      try {
        const { x, y, size } = squareCrop(bitmap.width, bitmap.height);
        const canvas = document.createElement('canvas');
        canvas.width = 360;
        canvas.height = 360;
        const context = canvas.getContext('2d');
        if (!context || !size) throw new Error('canvas unavailable');
        context.drawImage(bitmap, x, y, size, size, 0, 0, 360, 360);
        return await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('encode failed')), 'image/jpeg', 0.8);
        });
      } finally {
        bitmap.close();
      }
    }));
  } catch {
    return original;
  }
}
