import { BadGatewayException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import type { PlaceItem } from './place.types';

type KakaoDocument = {
  id: string;
  place_name: string;
  category_name: string;
  address_name: string;
  road_address_name: string;
  x: string;
  y: string;
  phone: string;
  place_url: string;
};

type KakaoResponse = { documents: KakaoDocument[] };

@Injectable()
export class KakaoClient {
  async search(query: string): Promise<PlaceItem[]> {
    const apiKey = process.env.KAKAO_REST_API_KEY;
    if (!apiKey) {
      throw new ServiceUnavailableException({
        code: 'KAKAO_KEY_MISSING',
        message: '서버의 장소 검색 설정을 확인해 주세요.',
      });
    }

    const url = new URL('https://dapi.kakao.com/v2/local/search/keyword.json');
    url.searchParams.set('query', query);
    url.searchParams.set('size', '15');

    let response: Response;
    try {
      response = await fetch(url, {
        headers: { Authorization: `KakaoAK ${apiKey}` },
        signal: AbortSignal.timeout(4_000),
      });
    } catch {
      throw new BadGatewayException({
        code: 'NETWORK_ERROR',
        message: '장소 검색에 실패했습니다. 잠시 후 다시 시도해 주세요.',
      });
    }

    if (response.status === 429) {
      throw new BadGatewayException({ code: 'API_LIMITED', message: '잠시 후 다시 시도해 주세요.' });
    }
    if (!response.ok) {
      throw new BadGatewayException({
        code: 'PLACE_PROVIDER_ERROR',
        message: '장소 검색에 실패했습니다. 잠시 후 다시 시도해 주세요.',
      });
    }

    const body = (await response.json()) as KakaoResponse;
    return body.documents.map((document) => ({
      provider: 'kakao',
      providerPlaceId: document.id,
      name: document.place_name,
      category: document.category_name || undefined,
      address: document.address_name || undefined,
      roadAddress: document.road_address_name || undefined,
      latitude: Number(document.y),
      longitude: Number(document.x),
      phone: document.phone || undefined,
      placeUrl: document.place_url || undefined,
    }));
  }
}
