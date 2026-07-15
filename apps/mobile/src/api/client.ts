import { z } from 'zod';
import type { PlaceItem } from '@/types/place';

const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');

const PlaceSchema = z.object({
  provider: z.literal('kakao'),
  providerPlaceId: z.string(),
  name: z.string(),
  category: z.string().optional(),
  address: z.string().optional(),
  roadAddress: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
  phone: z.string().optional(),
  placeUrl: z.string().optional(),
});

const SearchResponseSchema = z.object({
  query: z.string(),
  items: z.array(PlaceSchema),
  mode: z.enum(['mock', 'kakao']),
});

const ResolveResponseSchema = z.object({
  sourceUrl: z.string().optional(),
  status: z.enum(['QUERY_EXTRACTED', 'NEEDS_USER_INPUT']),
  queries: z.array(z.string()),
  errorCode: z.string().optional(),
});

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code = 'NETWORK_ERROR',
  ) {
    super(message);
  }
}

async function parseResponse<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  const body: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    const error = body as { message?: string; code?: string } | undefined;
    throw new ApiError(error?.message ?? '요청에 실패했습니다. 잠시 후 다시 시도해 주세요.', error?.code);
  }
  return schema.parse(body);
}

export async function searchPlaces(query: string): Promise<{ query: string; items: PlaceItem[]; mode: 'mock' | 'kakao' }> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/v1/places/search?query=${encodeURIComponent(query)}`);
  } catch {
    throw new ApiError('로컬 API 서버에 연결할 수 없습니다. 서버 실행 상태를 확인해 주세요.');
  }
  return parseResponse(response, SearchResponseSchema);
}

export async function resolveInstagramShare(payload: { url?: string; sharedText?: string }) {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/v1/imports/instagram/resolve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiError('공유 내용을 분석할 수 없습니다. 직접 장소를 검색해 주세요.');
  }
  return parseResponse(response, ResolveResponseSchema);
}

export async function getHealth() {
  const response = await fetch(`${API_URL}/health`);
  return parseResponse(
    response,
    z.object({ status: z.literal('ok'), placeProvider: z.enum(['mock', 'kakao']) }),
  );
}

export { API_URL };
