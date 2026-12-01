import { describe, expect, it } from 'vitest';
import { saveState } from './saveState';

const base = { dirty: false, draft: 'idle', sync: 'ok' as const, published: true };

describe('saveState', () => {
  it('shows 게시됨 for a published page, nothing on a blank new page', () => {
    expect(saveState(base)?.text).toBe('게시됨');
    expect(saveState({ ...base, published: false })).toBeNull();
  });
  it('walks unpublished edits through the draft steps', () => {
    expect(saveState({ ...base, dirty: true })?.text).toBe('쓰는 중');
    expect(saveState({ ...base, dirty: true, draft: 'saved' })?.text).toBe('임시 저장됨');
    expect(saveState({ ...base, dirty: true, draft: 'kept' })?.text).toBe('임시 보관함에 저장됨');
  });
  it('puts a lost connection and a failed draft first', () => {
    expect(saveState({ ...base, dirty: true, sync: 'retrying' })?.kind).toBe('offline');
    expect(saveState({ ...base, dirty: true, draft: 'failed', sync: 'error' })?.kind).toBe('failed');
  });
});
