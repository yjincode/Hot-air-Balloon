import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { validatePassword } from '../utils/validation';
import { localStorage } from '../services/storage/localStorage';
import { generateId } from '../utils/helpers';
import type { AuthState } from '../types/auth';

interface AuthStoreState extends AuthState {
  currentUser: { id: string; name: string } | null;
  setUser: (name: string) => void;
}

export const useAuthStore = create<AuthStoreState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      currentUser: null,

      login: (password: string) => {
        const isValid = validatePassword(password);
        if (isValid) {
          set({ isAuthenticated: true });
          localStorage.setAuth(true);
        }
        return isValid;
      },

      logout: () => {
        set({ isAuthenticated: false, currentUser: null });
        localStorage.clearAuth();
        localStorage.clearUser();
      },

      setUser: (name: string) => {
        const existingUser = get().currentUser;
        const user = { id: existingUser?.id ?? generateId(), name };
        set({ currentUser: user });
        localStorage.setUser(user);
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        isAuthenticated: state.isAuthenticated,
        currentUser: state.currentUser 
      }),
    }
  )
);
