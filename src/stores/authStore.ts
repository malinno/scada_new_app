import type { AuthState } from "../types/Auth";
import { create } from "zustand";
import { clearAuthTokens, getAccessToken } from "../libs/axiosClient";

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: getAccessToken(),
  login: (token, user) => set({ token, user }),
  logout: () => {
    clearAuthTokens();
    set({ user: null, token: null });
  },
}));
