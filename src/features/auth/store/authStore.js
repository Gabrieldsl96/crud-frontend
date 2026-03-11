import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Store global de autenticação — armazena dados do usuário logado e os tokens JWT.
 */
const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      /**
       * @param {{ id: string, name: string, email: string, role: string }} user
       * @param {{ accessToken: string, refreshToken: string }} [tokens]
       */
      setUser: (user, tokens) =>
        set({
          user,
          accessToken: tokens?.accessToken ?? null,
          refreshToken: tokens?.refreshToken ?? null,
          isAuthenticated: !!user,
        }),

      clearUser: () =>
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false }),
    }),
    {
      name: "auth-storage",
      storage: {
        getItem: (key) => {
          if (typeof window === "undefined") return null;
          return sessionStorage.getItem(key);
        },
        setItem: (key, value) => {
          if (typeof window === "undefined") return;
          sessionStorage.setItem(key, value);
        },
        removeItem: (key) => {
          if (typeof window === "undefined") return;
          sessionStorage.removeItem(key);
        },
      },
    }
  )
);

export default useAuthStore;
