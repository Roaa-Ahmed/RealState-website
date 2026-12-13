import { create } from "zustand";

// Listings created through the "Sell / List Property" form. They live in
// localStorage and are merged with db.json by the listings API, so a new
// listing behaves exactly like a seeded one.

const STORAGE_KEY = "hub-estate-listings";

const read = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const write = (items) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* storage can be unavailable; keep the in-memory list */
  }
};

const useListings = create((set, get) => ({
  items: read(),

  add: (listing) => {
    const items = [listing, ...get().items];
    write(items);
    set({ items });
    return listing;
  },

  remove: (id) => {
    const items = get().items.filter((item) => String(item.id) !== String(id));
    write(items);
    set({ items });
  },
}));

export const getUserListings = () => useListings.getState().items;

export default useListings;
