import { APP_CONFIG } from '../../utils/constants';

export const localStorage = {
  setAuth: (isAuthenticated: boolean): void => {
    window.localStorage.setItem(APP_CONFIG.PASSWORD_KEY, JSON.stringify(isAuthenticated));
  },

  getAuth: (): boolean => {
    const stored = window.localStorage.getItem(APP_CONFIG.PASSWORD_KEY);
    return stored ? JSON.parse(stored) : false;
  },

  clearAuth: (): void => {
    window.localStorage.removeItem(APP_CONFIG.PASSWORD_KEY);
  },

  setUser: (user: { id: string; name: string }): void => {
    window.localStorage.setItem(APP_CONFIG.USER_KEY, JSON.stringify(user));
  },

  getUser: (): { id: string; name: string } | null => {
    const stored = window.localStorage.getItem(APP_CONFIG.USER_KEY);
    return stored ? JSON.parse(stored) : null;
  },

  clearUser: (): void => {
    window.localStorage.removeItem(APP_CONFIG.USER_KEY);
  }
};