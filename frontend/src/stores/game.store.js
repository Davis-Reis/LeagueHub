import { create } from "zustand";
import { getGamesByLeagueIdRequest } from "../apis/game.api";

export const useGameStore = create((set) => ({
  games: [],
  isLoading: false,
  error: null,

  getGamesByLeagueId: async (leagueId) => {
    set({ isLoading: true, error: null });

    try {
      const response = await getGamesByLeagueIdRequest(leagueId);
      console.log(response);
      set({
        games: response.data.games || [],
        isLoading: false,
      });

      return response.data.games;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to fetch games";

      set({
        games: [],
        isLoading: false,
        error: message,
      });

      throw new Error(message);
    }
  },

  clearGames: () => set({ games: [] }),

  clearError: () => set({ error: null }),
}));
