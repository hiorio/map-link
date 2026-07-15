import { describe, expect, it } from 'vitest';
import { normalizePlaceQuery } from './query';

describe('normalizePlaceQuery', () => {
  it('normalizes whitespace and unsafe punctuation', () => {
    expect(normalizePlaceQuery('  런던베이글   <안국>  ')).toBe('런던베이글 안국');
  });

  it('rejects one-letter queries', () => {
    expect(() => normalizePlaceQuery('a')).toThrow();
  });
});
