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

export type SavedPlace = {
  id: string;
  provider: 'kakao';
  providerPlaceId: string;
  name: string;
  category?: string;
  address?: string;
  roadAddress?: string;
  latitude: number;
  longitude: number;
  phone?: string;
  providerPlaceUrl?: string;
  sourceType: 'instagram' | 'manual';
  sourceUrl?: string;
  sourceSharedText?: string;
  memo?: string;
  createdAt: string;
  updatedAt: string;
};

export type NewSavedPlace = Omit<SavedPlace, 'id' | 'createdAt' | 'updatedAt'>;

export type ImportJobStatus =
  | 'RECEIVED'
  | 'PARSING'
  | 'NEEDS_INPUT'
  | 'SEARCHING'
  | 'REVIEWING'
  | 'SAVED'
  | 'FAILED';
