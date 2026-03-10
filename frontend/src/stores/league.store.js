import { create } from "zustand";
import { leaguesRequest, createLeagueRequest } from "../apis/league.api";

export const useLeagueStore = create((set) => ({
  leagues: [],        // array of leagues
  error: null,
  isLoading: false,

  // Fetch all leagues
  getAllLeagues: async () => {
    set({ error: null });

    try {
      const response = await leaguesRequest();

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

  createLeague: async (leagueData) => {
    set({ isLoading: true, error: null });

    try {
      const response = await createLeagueRequest(leagueData);

      set((state) => ({
        leagues: [...state.leagues, response.data.league],
        isLoading: false
      }));

    } catch (error) {
      set({
        isLoading: false,
        error: "Failed to create league"
      });
    }
  },

  clearError: () => set({ error: null }),
}));