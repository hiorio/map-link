import { describe, expect, it } from 'vitest';
import { extractPlaceQueries, findInstagramUrl, normalizeInstagramUrl } from './instagram-parser';

describe('Instagram parser', () => {
  it('removes tracking parameters and normalizes the host', () => {
    expect(normalizeInstagramUrl('https://m.instagram.com/reel/ABC_123/?igsh=secret')).toBe(
      'https://www.instagram.com/reel/ABC_123/',
    );
  });

  it('rejects lookalike domains and unsupported paths', () => {
    expect(normalizeInstagramUrl('https://instagram.com.evil.test/reel/ABC/')).toBeUndefined();
    expect(normalizeInstagramUrl('https://www.instagram.com/explore/')).toBeUndefined();
  });

  it('prefers an Instagram URL when text contains multiple links', () => {
    expect(findInstagramUrl('https://example.com https://www.instagram.com/p/POST1/?utm_source=x')).toBe(
      'https://www.instagram.com/p/POST1/',
    );
  });

  it('ranks a store and region phrase as a query candidate', () => {
    const queries = extractPlaceQueries(
      '성수동에서 꼭 가봐야 할 소금빵 맛집\n자연도소금빵 성수점\nhttps://www.instagram.com/reel/ABC123/',
    );
    expect(queries[0]).toContain('자연도소금빵 성수점');
    expect(queries).toHaveLength(3);
  });

  it('returns no candidates for URL-only shares', () => {
    expect(extractPlaceQueries('https://www.instagram.com/reel/ABC123/')).toEqual([]);
  });
});
