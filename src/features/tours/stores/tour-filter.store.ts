import { create } from "zustand";

interface TourFilterState {
  search: string;
  page: number;
  limit: number;

  setSearch: (search: string) => void;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  resetFilters: () => void;
}

const initialState = {
  search: "",
  page: 1,
  limit: 12,
};

export const useTourFilterStore = create<TourFilterState>((set) => ({
  ...initialState,

  setSearch: (search) =>
    set({
      search,
      page: 1,
    }),

  setPage: (page) =>
    set({
      page: Math.max(1, page),
    }),

  setLimit: (limit) =>
    set({
      limit: Math.min(100, Math.max(1, limit)),
      page: 1,
    }),

  resetFilters: () => set(initialState),
}));
