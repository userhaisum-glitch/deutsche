import { create } from "zustand";
import { api, User } from "../api";

interface AuthStore {
  user: User | null;
  token: string | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
  loadFromStorage: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  loading: false,

  setUser: (user) => set({ user }),

  login: async (email, password) => {
    set({ loading: true });
    try {
      const res = await api.auth.login(email, password);
      localStorage.setItem("dm_token", res.tokens.access_token);
      set({ user: res.user, token: res.tokens.access_token });
    } finally {
      set({ loading: false });
    }
  },

  register: async (email, password, name) => {
    set({ loading: true });
    try {
      const res = await api.auth.register(email, password, name);
      localStorage.setItem("dm_token", res.tokens.access_token);
      set({ user: res.user, token: res.tokens.access_token });
    } finally {
      set({ loading: false });
    }
  },

  logout: () => {
    localStorage.removeItem("dm_token");
    set({ user: null, token: null });
  },

  loadFromStorage: async () => {
    const tk = localStorage.getItem("dm_token");
    if (!tk) return;
    try {
      const user = await api.users.me();
      set({ user, token: tk });
    } catch {
      localStorage.removeItem("dm_token");
    }
  },
}));
