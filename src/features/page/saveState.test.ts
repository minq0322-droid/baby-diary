import { describe, expect, it } from 'vitest';
import { saveState } from './saveState';

const base = { dirty: false, draft: 'idle', sync: 'ok' as const, everSaved: true };

describe('saveState', () => {
  it('shows saved once the page exists, nothing on a blank new page', () => {
    expect(saveState(base)?.text).toBe('저장됨');
    expect(saveState({ ...base, everSaved: false })).toBeNull();
  });
  it('shows saving while there are edits or the server is catching up', () => {
    expect(saveState({ ...base, dirty: true })?.kind).toBe('saving');
    expect(saveState({ ...base, sync: 'saving' })?.kind).toBe('saving');
  });
  it('puts a lost connection and a failed draft first', () => {
    expect(saveState({ ...base, dirty: true, sync: 'retrying' })?.kind).toBe('offline');
    expect(saveState({ ...base, dirty: true, draft: 'failed', sync: 'error' })?.kind).toBe('failed');
  });
});
