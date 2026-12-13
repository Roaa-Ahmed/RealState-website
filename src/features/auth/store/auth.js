import { create } from "zustand";

// Signed-in user, kept in localStorage so the header stays correct after a
// reload. The password is never stored: only the profile fields we display.

const STORAGE_KEY = "hub-estate-user";

const read = () => {
  try {
    const user = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return user && user.email ? user : null;
  } catch {
    return null;
  }
};

const write = (user) => {
  try {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore unavailable storage */
  }
};

const initialUser = read();

const useAuth = create((set) => ({
  user: initialUser,
  email: initialUser?.email ?? "null",

  setEmail: (email) => set({ email }),

  setUser: (user) => {
    const session = user
      ? { id: user.id, name: user.name, email: user.email, avatar: user.avatar }
      : null;
    write(session);
    set({ user: session, email: session?.email ?? "null" });
  },

  logout: () => {
    write(null);
    set({ user: null, email: "null" });
  },
}));

export default useAuth;
