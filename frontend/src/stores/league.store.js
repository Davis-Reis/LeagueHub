import { create } from "zustand";
import { 
  allLeaguesRequest,
  createLeagueRequest,
  updateLeagueRequest,
  deleteLeagueRequest,
  adminLeaguesRequest
 } from "../apis/league.api";

export const useLeagueStore = create((set) => ({
  leagues: [],        // array of leagues
  error: null,
  isLoading: false,

  // Fetch all leagues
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
        isLoading: false
      }));
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to create league";
      set({
        isLoading: false,
        error: message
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
            : league
        ),
        isLoading: false
      }));
      return response.data;
    } catch(error){
        const message = error.response?.data?.message || "Failed to update league data";
        set({
          isLoading: false,
          error: message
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
        leagues: state.leagues.filter(
          (league) => league._id !== leagueId
        ),
      }));
      return response.data;
    } catch(error){
      const message = error.response?.data?.message || "Failed to archive league";
      set({
          isLoading: false,
          error: message
      });
      throw new Error(message);      
    }
  },

  clearError: () => set({ error: null }),
}));