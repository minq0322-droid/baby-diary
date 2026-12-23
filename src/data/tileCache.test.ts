import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DataStore } from './DataStore';
import { createQueue, squareCrop, tileThumb } from './tileCache';

afterEach(() => vi.unstubAllGlobals());

describe('격자 사진', () => {
  it('가로와 세로 사진의 정중앙 정사각을 계산한다', () => {
    expect(squareCrop(1200, 800)).toEqual({ x: 200, y: 0, size: 800 });
    expect(squareCrop(800, 1200)).toEqual({ x: 0, y: 200, size: 800 });
    expect(squareCrop(360, 360)).toEqual({ x: 0, y: 0, size: 360 });
  });
  it('비트맵이 없으면 화면용 원래 주소를 돌려주고 중복 요청을 합친다', async () => {
    vi.stubGlobal('createImageBitmap', undefined);
    const resolvePhotoThumb = vi.fn(async () => 'https://example.com/thumb.jpg');
    const store = { resolvePhotoThumb } as unknown as DataStore;
    const first = tileThumb(store, 'asset/no-bitmap');
    const second = tileThumb(store, 'asset/no-bitmap');
    expect(first).toBe(second);
    expect(await first).toBe('https://example.com/thumb.jpg');
    expect(resolvePhotoThumb).toHaveBeenCalledTimes(1);
  });
  it('비트맵 실패도 원래 주소로 물러난다', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, blob: async () => new Blob() })));
    vi.stubGlobal('createImageBitmap', vi.fn(async () => { throw new Error('decode failed'); }));
    const store = { resolvePhotoSrc: async () => 'https://example.com/original.jpg' } as unknown as DataStore;
    expect(await tileThumb(store, 'asset/bad-bitmap')).toBe('https://example.com/original.jpg');
  });
  it('세 장만 실행하고 실패한 자리도 다음 작업에 넘긴다', async () => {
    const queue = createQueue(3);
    let active = 0;
    let peak = 0;
    const started: number[] = [];
    const jobs = Array.from({ length: 10 }, (_, index) => queue(async () => {
      started.push(index);
      active++;
      peak = Math.max(peak, active);
      await Promise.resolve();
      active--;
      if (index === 1) throw new Error('failed');
      return index;
    }));
    const results = await Promise.allSettled(jobs);
    expect(peak).toBe(3);
    expect(started).toEqual(Array.from({ length: 10 }, (_, index) => index));
    expect(results[1].status).toBe('rejected');
    expect(results[9]).toEqual({ status: 'fulfilled', value: 9 });
  });
});
