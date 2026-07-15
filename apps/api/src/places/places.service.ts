import { Injectable } from '@nestjs/common';
import { KakaoClient } from './kakao.client';
import { MOCK_PLACES } from './mock-places';
import type { PlaceItem, PlaceSearchResponse } from './place.types';
import { normalizePlaceQuery } from './query';

function compact(value: string) {
  return value.toLocaleLowerCase('ko-KR').replace(/\s+/g, '');
}

function scorePlace(place: PlaceItem, query: string) {
  const normalizedName = compact(place.name);
  const normalizedQuery = compact(query);
  const queryTokens = query.split(' ').filter(Boolean);
  let score = 0;
  if (normalizedName === normalizedQuery) score += 100;
  if (normalizedName.includes(normalizedQuery) || normalizedQuery.includes(normalizedName)) score += 50;
  score += queryTokens.filter((token) => compact(`${place.name} ${place.roadAddress ?? place.address ?? ''}`).includes(compact(token))).length * 8;
  if (/음식점|카페/.test(place.category ?? '')) score += 4;
  return score;
}

@Injectable()
export class PlacesService {
  constructor(private readonly kakaoClient: KakaoClient) {}

  async search(rawQuery: unknown): Promise<PlaceSearchResponse> {
    const query = normalizePlaceQuery(rawQuery);
    const mode = process.env.KAKAO_API_MODE === 'kakao' ? 'kakao' : 'mock';
    const results = mode === 'kakao'
      ? await this.kakaoClient.search(query)
      : this.searchMock(query);

    const items = results
      .map((item, index) => ({ item, index, score: scorePlace(item, query) }))
      .sort((left, right) => right.score - left.score || left.index - right.index)
      .slice(0, 15)
      .map(({ item }) => item);

    return { query, items, mode };
  }

  private searchMock(query: string) {
    const tokens = query.split(/\s+/).map(compact);
    const matched = MOCK_PLACES.filter((place) => {
      const haystack = compact(`${place.name} ${place.address ?? ''} ${place.roadAddress ?? ''} ${place.category ?? ''}`);
      return tokens.some((token) => haystack.includes(token));
    });
    return matched.length > 0 ? matched : MOCK_PLACES.slice(0, 3);
  }
}
