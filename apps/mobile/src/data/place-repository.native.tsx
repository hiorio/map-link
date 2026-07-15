import { SQLiteProvider, type SQLiteDatabase, useSQLiteContext } from 'expo-sqlite';
import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { NewSavedPlace, SavedPlace } from '@/types/place';
import { rowToPlace, type PlaceRow } from './place-row';
import type { PlaceRepositoryValue, SaveResult } from './place-repository.types';

const PlaceRepositoryContext = createContext<PlaceRepositoryValue | null>(null);

async function migrateDatabase(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS saved_place (
      id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      provider_place_id TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT,
      address TEXT,
      road_address TEXT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      phone TEXT,
      provider_place_url TEXT,
      source_type TEXT NOT NULL,
      source_url TEXT,
      source_shared_text TEXT,
      memo TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(provider, provider_place_id)
    );
    CREATE INDEX IF NOT EXISTS idx_saved_place_created_at
      ON saved_place(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_saved_place_coordinate
      ON saved_place(latitude, longitude);
  `);
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function NativeRepository({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [places, setPlaces] = useState<SavedPlace[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const rows = await db.getAllAsync<PlaceRow>('SELECT * FROM saved_place ORDER BY created_at DESC');
    setPlaces(rows.map(rowToPlace));
    setLoading(false);
  }, [db]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const savePlace = useCallback(async (input: NewSavedPlace): Promise<SaveResult> => {
    const existing = await db.getFirstAsync<PlaceRow>(
      'SELECT * FROM saved_place WHERE provider = ? AND provider_place_id = ?',
      input.provider,
      input.providerPlaceId,
    );
    if (existing) return { kind: 'duplicate', place: rowToPlace(existing) };

    const timestamp = new Date().toISOString();
    const place: SavedPlace = { ...input, id: createId(), createdAt: timestamp, updatedAt: timestamp };
    await db.runAsync(
      `INSERT INTO saved_place (
        id, provider, provider_place_id, name, category, address, road_address,
        latitude, longitude, phone, provider_place_url, source_type, source_url,
        source_shared_text, memo, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      place.id,
      place.provider,
      place.providerPlaceId,
      place.name,
      place.category ?? null,
      place.address ?? null,
      place.roadAddress ?? null,
      place.latitude,
      place.longitude,
      place.phone ?? null,
      place.providerPlaceUrl ?? null,
      place.sourceType,
      place.sourceUrl ?? null,
      place.sourceSharedText ?? null,
      place.memo ?? null,
      place.createdAt,
      place.updatedAt,
    );
    await refresh();
    return { kind: 'saved', place };
  }, [db, refresh]);

  const updateMemo = useCallback(async (id: string, memo: string) => {
    await db.runAsync(
      'UPDATE saved_place SET memo = ?, updated_at = ? WHERE id = ?',
      memo.trim() || null,
      new Date().toISOString(),
      id,
    );
    await refresh();
  }, [db, refresh]);

  const deletePlace = useCallback(async (id: string) => {
    await db.runAsync('DELETE FROM saved_place WHERE id = ?', id);
    await refresh();
  }, [db, refresh]);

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

export function PlaceRepositoryProvider({ children }: PropsWithChildren) {
  return (
    <SQLiteProvider databaseName="matzip-map.db" onInit={migrateDatabase}>
      <NativeRepository>{children}</NativeRepository>
    </SQLiteProvider>
  );
}

export function usePlaceRepository() {
  const repository = useContext(PlaceRepositoryContext);
  if (!repository) throw new Error('usePlaceRepository must be used inside PlaceRepositoryProvider');
  return repository;
}
