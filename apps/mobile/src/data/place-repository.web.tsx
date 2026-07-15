import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { NewSavedPlace, SavedPlace } from '@/types/place';
import type { PlaceRepositoryValue, SaveResult } from './place-repository.types';

const STORAGE_KEY = 'matzip-map.saved-places.v1';
const PlaceRepositoryContext = createContext<PlaceRepositoryValue | null>(null);

function readPlaces(): SavedPlace[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as SavedPlace[];
    return parsed.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  } catch {
    return [];
  }
}

function writePlaces(places: SavedPlace[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(places));
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function PlaceRepositoryProvider({ children }: PropsWithChildren) {
  const [places, setPlaces] = useState<SavedPlace[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setPlaces(readPlaces());
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const savePlace = useCallback(async (input: NewSavedPlace): Promise<SaveResult> => {
    const current = readPlaces();
    const duplicate = current.find(
      (place) => place.provider === input.provider && place.providerPlaceId === input.providerPlaceId,
    );
    if (duplicate) return { kind: 'duplicate', place: duplicate };
    const timestamp = new Date().toISOString();
    const place: SavedPlace = { ...input, id: createId(), createdAt: timestamp, updatedAt: timestamp };
    writePlaces([place, ...current]);
    await refresh();
    return { kind: 'saved', place };
  }, [refresh]);

  const updateMemo = useCallback(async (id: string, memo: string) => {
    const current = readPlaces().map((place) => place.id === id
      ? { ...place, memo: memo.trim() || undefined, updatedAt: new Date().toISOString() }
      : place);
    writePlaces(current);
    await refresh();
  }, [refresh]);

  const deletePlace = useCallback(async (id: string) => {
    writePlaces(readPlaces().filter((place) => place.id !== id));
    await refresh();
  }, [refresh]);

  const value = useMemo<PlaceRepositoryValue>(() => ({
    places,
    loading,
    refresh,
    getPlace: (id) => places.find((place) => place.id === id),
    savePlace,
    updateMemo,
    deletePlace,
  }), [deletePlace, loading, places, refresh, savePlace, updateMemo]);

  return <PlaceRepositoryContext.Provider value={value}>{children}</PlaceRepositoryContext.Provider>;
}

export function usePlaceRepository() {
  const repository = useContext(PlaceRepositoryContext);
  if (!repository) throw new Error('usePlaceRepository must be used inside PlaceRepositoryProvider');
  return repository;
}
