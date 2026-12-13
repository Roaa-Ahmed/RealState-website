import { create } from "zustand";

// Saved properties live in localStorage so the hearts stay in sync between
// the listing cards, the details page and the navbar, and survive a reload.

const STORAGE_KEY = "hub-estate-favorites";

const read = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
};

const write = (ids) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    /* storage can be unavailable (private mode); keep the in-memory state */
  }
};

const useFavorites = create((set, get) => ({
  ids: read(),

  isFavorite: (id) => get().ids.includes(String(id)),

  toggle: (id) => {
    const key = String(id);
    const ids = get().ids.includes(key)
      ? get().ids.filter((item) => item !== key)
      : [...get().ids, key];
    write(ids);
    set({ ids });
    return ids.includes(key);
  },

  remove: (id) => {
    const key = String(id);
    const ids = get().ids.filter((item) => item !== key);
    write(ids);
    set({ ids });
  },
}));

export default useFavorites;
