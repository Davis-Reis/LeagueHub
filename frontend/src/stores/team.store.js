import { create } from "zustand";
import {
  getLeagueTeamsRequest,
  createTeamRequest,
  addPlayerToTeamRequest,
} from "../apis/team.api";

export const useTeamStore = create((set) => ({
  teams: [],
  error: null,
  isLoading: false,

  // Fetch all teams for a league
  getLeagueTeams: async (leagueId) => {
    set({ error: null, isLoading: true });

    try {
      const response = await getLeagueTeamsRequest(leagueId);

      set({
        teams: response.data.teams,
        isLoading: false,
      });

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to fetch teams";
      set({
        teams: [],
        error: message,
        isLoading: false,
      });
      throw new Error(message);
    }
  },

  // Create a new team in a league
  createTeam: async (leagueId, teamData) => {
    set({ error: null, isLoading: true });

    try {
      const response = await createTeamRequest(leagueId, teamData);

      set((state) => ({
        teams: [...state.teams, response.data.team],
        isLoading: false,
      }));

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to create team";
      set({
        error: message,
        isLoading: false,
      });
      throw new Error(message);
    }
  },

  // Add player to a team
  addPlayerToTeam: async (teamId, playerData) => {
    set({ error: null, isLoading: true });

    try {
      const response = await addPlayerToTeamRequest(teamId, playerData);

      set((state) => ({
        teams: state.teams.map((team) =>
          team._id === response.data.team._id ? response.data.team : team
        ),
        isLoading: false,
      }));

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to add player to team";
      set({
        error: message,
        isLoading: false,
      });
      throw new Error(message);
    }
  },

  clearError: () => set({ error: null }),
}));