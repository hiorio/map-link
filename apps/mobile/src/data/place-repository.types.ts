import type { NewSavedPlace, SavedPlace } from '@/types/place';

export type SaveResult =
  | { kind: 'saved'; place: SavedPlace }
  | { kind: 'duplicate'; place: SavedPlace };

export type PlaceRepositoryValue = {
  places: SavedPlace[];
  loading: boolean;
  refresh: () => Promise<void>;
  getPlace: (id: string) => SavedPlace | undefined;
  savePlace: (place: NewSavedPlace) => Promise<SaveResult>;
  updateMemo: (id: string, memo: string) => Promise<void>;
  deletePlace: (id: string) => Promise<void>;
};
