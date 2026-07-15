import type { SavedPlace } from '@/types/place';

export type PlaceRow = {
  id: string;
  provider: 'kakao';
  provider_place_id: string;
  name: string;
  category: string | null;
  address: string | null;
  road_address: string | null;
  latitude: number;
  longitude: number;
  phone: string | null;
  provider_place_url: string | null;
  source_type: 'instagram' | 'manual';
  source_url: string | null;
  source_shared_text: string | null;
  memo: string | null;
  created_at: string;
  updated_at: string;
};

export function rowToPlace(row: PlaceRow): SavedPlace {
  return {
    id: row.id,
    provider: row.provider,
    providerPlaceId: row.provider_place_id,
    name: row.name,
    category: row.category ?? undefined,
    address: row.address ?? undefined,
    roadAddress: row.road_address ?? undefined,
    latitude: row.latitude,
    longitude: row.longitude,
    phone: row.phone ?? undefined,
    providerPlaceUrl: row.provider_place_url ?? undefined,
    sourceType: row.source_type,
    sourceUrl: row.source_url ?? undefined,
    sourceSharedText: row.source_shared_text ?? undefined,
    memo: row.memo ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
