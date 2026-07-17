import { create } from 'zustand';

export const useStore = create((set) => ({
  user: null,
  dashboard: null,
  loading: false,
  error: null,
  setUser: (user) => set({ user }),
  setDashboard: (dashboard) => set({ dashboard }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));
