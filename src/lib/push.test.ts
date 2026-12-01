import { describe, expect, it } from 'vitest';
import { base64UrlToBytes, pushSupport, type PushEnv } from './push';

const env = (patch: Partial<PushEnv> = {}): PushEnv => ({
  hasPush: true,
  isIos: false,
  standalone: false,
  permission: 'default',
  ...patch,
});

describe('pushSupport', () => {
  it('asks iPhone users to add the app to the home screen first', () => {
    expect(pushSupport(env({ isIos: true, hasPush: false }))).toBe('install');
    expect(pushSupport(env({ isIos: true, standalone: true }))).toBe('ready');
  });
  it('reports blocked and missing push', () => {
    expect(pushSupport(env({ permission: 'denied' }))).toBe('denied');
    expect(pushSupport(env({ hasPush: false }))).toBe('unsupported');
  });
});

describe('base64UrlToBytes', () => {
  it('decodes unpadded base64url', () => {
    expect([...base64UrlToBytes('_-8')]).toEqual([255, 239]);
  });
});
