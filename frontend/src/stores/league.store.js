import { create } from "zustand";
import { leaguesRequest } from "../apis/league.api";

export const useLeagueStore = create((set) => ({
  leagues: [],        // array of leagues
  error: null,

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

  clearError: () => set({ error: null }),
}));