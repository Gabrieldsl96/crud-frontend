import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Store global de autenticação — armazena dados do usuário logado.
 * Não armazena tokens JWT (esses ficam em httpOnly cookie).
 */
const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      /** @param {{ id: string, name: string, email: string, role: string }} user */
      setUser: (user) => set({ user, isAuthenticated: !!user }),

      clearUser: () => set({ user: null, isAuthenticated: false }),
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
