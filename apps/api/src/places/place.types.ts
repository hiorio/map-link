export type PlaceItem = {
  provider: 'kakao';
  providerPlaceId: string;
  name: string;
  category?: string;
  address?: string;
  roadAddress?: string;
  latitude: number;
  longitude: number;
  phone?: string;
  placeUrl?: string;
};

export type PlaceSearchResponse = {
  query: string;
  items: PlaceItem[];
  mode: 'mock' | 'kakao';
};
