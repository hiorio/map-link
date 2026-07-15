import { create } from 'zustand';
import type { ImportJobStatus, PlaceItem } from '@/types/place';

type ImportState = {
  status: ImportJobStatus;
  sourceUrl?: string;
  sharedText?: string;
  queries: string[];
  selectedPlace?: PlaceItem;
  setPayload: (payload: { sourceUrl?: string; sharedText?: string }) => void;
  setResolved: (payload: { sourceUrl?: string; queries: string[] }) => void;
  setStatus: (status: ImportJobStatus) => void;
  selectPlace: (place: PlaceItem) => void;
  reset: () => void;
};

const initialState = {
  status: 'RECEIVED' as const,
  sourceUrl: undefined,
  sharedText: undefined,
  queries: [],
  selectedPlace: undefined,
};

export const useImportStore = create<ImportState>((set) => ({
  ...initialState,
  setPayload: (payload) => set({ ...payload, status: 'RECEIVED' }),
  setResolved: ({ sourceUrl, queries }) => set({ sourceUrl, queries, status: queries.length ? 'SEARCHING' : 'NEEDS_INPUT' }),
  setStatus: (status) => set({ status }),
  selectPlace: (selectedPlace) => set({ selectedPlace, status: 'REVIEWING' }),
  reset: () => set(initialState),
}));
