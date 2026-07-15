import { describe, expect, it } from 'vitest';
import { rowToPlace } from './place-row';

describe('rowToPlace', () => {
  it('maps SQLite columns and removes nullable optionals', () => {
    const place = rowToPlace({
      id: '1', provider: 'kakao', provider_place_id: '42', name: '테스트 카페',
      category: null, address: null, road_address: '서울시 테스트로 1', latitude: 37.5,
      longitude: 127, phone: null, provider_place_url: null, source_type: 'manual',
      source_url: null, source_shared_text: null, memo: null,
      created_at: '2026-07-15T00:00:00.000Z', updated_at: '2026-07-15T00:00:00.000Z',
    });
    expect(place.providerPlaceId).toBe('42');
    expect(place.category).toBeUndefined();
    expect(place.roadAddress).toContain('테스트로');
  });
});
