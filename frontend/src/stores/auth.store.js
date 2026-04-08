import { create } from "zustand";
import {
  signupRequest,
  verifyEmailRequest,
  loginRequest,
  logoutRequest,
  checkAuthRequest,
  getProfileStatsRequest,
  setSeasonTargetRequest,
} from "../apis/auth.api";

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  hasCheckedAuth: false,

  signup: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await signupRequest(data);

      set({
        user: response.data.user,
        isAuthenticated: true,
        isLoading: false,
        hasCheckedAuth: true,
      });

      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || "Signup failed",
      });
      throw error;
    }
  },

  verifyEmail: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await verifyEmailRequest(data);
      set({
        user: response.data.user,
        isAuthenticated: true,
        isLoading: false,
      });
      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || "Verification failed",
      });
      throw error;
    }
  },

  login: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await loginRequest(data);
      set({
        user: response.data.user,
        isAuthenticated: true,
        isLoading: false,
      });
      return response.data;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || "Login failed",
      });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true, error: null });
    try {
      await logoutRequest();
    } finally {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        hasCheckedAuth: true,
      });
    }
  },

  checkAuth: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await checkAuthRequest();
      set({
        user: response.data.user,
        isAuthenticated: true,
        isLoading: false,
        hasCheckedAuth: true,
      });
    } catch {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        hasCheckedAuth: true,
      });
    }
  },

  getProfileStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await getProfileStatsRequest();
      set({ isLoading: false });
      return response.data.stats;
    } catch (error) {
      set({ isLoading: false, error: error.response?.data?.message || "Failed to load profile stats" });
      throw error;
    }
  },

  setSeasonTarget: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await setSeasonTargetRequest(data);
      set((state) => ({
        isLoading: false,
        user: { ...state.user, seasonTargets: response.data.seasonTargets }
      }));
      return response.data;
    } catch (error) {
      set({ isLoading: false, error: error.response?.data?.message || "Failed to set target" });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
