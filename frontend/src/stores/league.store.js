/**
 * league.store.js
 *
 * Zustand store for league state management.
 * Handles all league-related operations including:
 * - Fetching all public leagues
 * - Fetching leagues created by a specific admin
 * - Creating, updating, and deleting leagues
 * - Managing league settings (name, sport type, dates, team limits)
 */

import { create } from "zustand";
import {
  allLeaguesRequest,
  getLeagueByIdRequest,
  createLeagueRequest,
  updateLeagueRequest,
  deleteLeagueRequest,
  adminLeaguesRequest,
  generateLeagueScheduleRequest,
  getMyLeaguesRequest,
} from "../apis/league.api";

export const useLeagueStore = create((set) => ({
  leagues: [], // Array of league objects
  generatedSchedule: null, // Schedule message when complete
  schedulePreview: [], // Array of game schedules
  error: null, // Error message if any operation fails
  isLoading: false, // Loading state for async operations

  /**
   * Fetch all public leagues (for browse page)
   */
  getAllLeagues: async () => {
    set({ error: null });

    try {
      const response = await allLeaguesRequest();

      set({
        leagues: response.data.leagues, // store the array
      });
    } catch (error) {
      set({
        leagues: [],
        error: "Failed to fetch leagues",
      });
    }
  },

  // Fetch a single league by ID
  getLeagueById: async (leagueId) => {
    set({ error: null });

    try {
      const response = await getLeagueByIdRequest(leagueId);
      return response.data.league;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to fetch league";
      set({ error: message });
      throw new Error(message);
    }
  },

  // Fetch leagues created by admin
  getAdminLeagues: async (userId) => {
    set({ error: null });
    try {
      const response = await adminLeaguesRequest(userId);

      set({
        leagues: response.data.leagues, // store the array
      });
    } catch (error) {
      set({
        leagues: [],
        error: "Failed to fetch leagues",
      });
    }
  },

  // Create a league
  createLeague: async (leagueData) => {
    set({ isLoading: true, error: null });

    try {
      const response = await createLeagueRequest(leagueData);

      set((state) => ({
        leagues: [...state.leagues, response.data.league],
        isLoading: false,
      }));
      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to create league";
      set({
        isLoading: false,
        error: message,
      });
      throw new Error(message);
    }
  },

  // Edit information about a league
  updateLeague: async (leagueId, leagueData) => {
    set({ isLoading: true, error: null });

    try {
      const response = await updateLeagueRequest(leagueId, leagueData);
      set((state) => ({
        leagues: state.leagues.map((league) =>
          league._id === response.data.league._id
            ? response.data.league
            : league,
        ),
        isLoading: false,
      }));
      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to update league data";
      set({
        isLoading: false,
        error: message,
      });
      throw new Error(message);
    }
  },

  // Delete the league
  deleteLeague: async (leagueId) => {
    set({ isLoading: true, error: null });

    try {
      const response = await deleteLeagueRequest(leagueId);

      set((state) => ({
        leagues: state.leagues.filter((league) => league._id !== leagueId),
      }));
      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to archive league";
      set({
        isLoading: false,
        error: message,
      });
      throw new Error(message);
    }
  },

  // Generate games schedule
  generateLeagueSchedule: async (leagueId) => {
    set({ isLoading: true, error: null });

    try {
      const response = await generateLeagueScheduleRequest(leagueId);

      set({
        generatedSchedule: response.data,
        schedulePreview: response.data.schedulePreview || [],
        isLoading: false,
      });

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to generate schedule";

      set({ isLoading: false, error: message });

      throw new Error(message);
    }
  },

  clearGeneratedSchedule: () =>
    set({
      generatedSchedule: null,
      schedulePreview: [],
    }),

  getMyLeagues: async (role) => {
    set({ error: null });
    try {
      const response = await getMyLeaguesRequest(role);
      return response.data.leagues || [];
    } catch (error) {
      set({ error: "Failed to fetch leagues" });
      return [];
    }
  },

  clearError: () => set({ error: null }),
}));
