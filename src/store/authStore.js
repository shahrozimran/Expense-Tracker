import { create } from 'zustand';

export const useAuthStore = create((set, get) => ({
  isAuthenticated: localStorage.getItem('is_authenticated') === 'true',
  username: localStorage.getItem('auth_username') || '',

  login: (username, password) => {
    const expectedUsername = import.meta.env.VITE_AUTH_USERNAME;
    const expectedPassword = import.meta.env.VITE_AUTH_PASSWORD;

    if (!expectedUsername || !expectedPassword) {
      console.error('Auth env vars not set. Check VITE_AUTH_USERNAME and VITE_AUTH_PASSWORD in your .env file.');
      return false;
    }

    if (username === expectedUsername && password === expectedPassword) {
      localStorage.setItem('is_authenticated', 'true');
      localStorage.setItem('auth_username', username);
      set({ isAuthenticated: true, username });
      return true;
    }
    return false;
  },

  logout: () => {
    localStorage.removeItem('is_authenticated');
    localStorage.removeItem('auth_username');
    set({ isAuthenticated: false, username: '' });
  }
}));
