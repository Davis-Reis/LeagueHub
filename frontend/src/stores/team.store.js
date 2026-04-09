/**
 * team.store.js
 *
 * Zustand store for team state management.
 * Handles all team-related operations including:
 * - Fetching teams for a league
 * - Creating, updating, and deleting teams
 * - Managing player rosters (add, update, remove players)
 * - Assigning coaches to teams
 *
 * This store maintains a local cache of teams that gets updated
 * after each API call to keep the UI in sync with the database.
 */

import { create } from "zustand";
import {
  getLeagueTeamsRequest,
  getTeamByIdRequest,
  createTeamRequest,
  updateTeamRequest,
  deleteTeamRequest,
  addPlayerToTeamRequest,
  updatePlayerRequest,
  removePlayerRequest,
  getMyTeamsRequest,
  leaveTeamRequest,
  searchPlayersRequest,
  recordPlayerGoalRequest,
  reversePlayerGoalRequest,
  recordPlayerPenaltyRequest,
  reversePlayerPenaltyRequest,
} from "../apis/team.api";

/**
 * Create the team store using Zustand
 * The store contains both state and actions (functions that modify state)
 */
export const useTeamStore = create((set) => ({
  // ============ STATE ============
  teams: [], // Array of team objects for the current league
  myTeams: [], // teams the logged-in users belongs to
  searchedPlayers: [], // Results from the player search page
  error: null, // Error message if any operation fails
  isLoading: false, // Loading state for async operations

  // ============ ACTIONS ============

  /**
   * Fetch all teams belonging to a specific league
   * Updates the teams array with the fetched data
   * @param {string} leagueId - The league ID to fetch teams for
   * @returns {Object} Response data containing teams array
   */
  getLeagueTeams: async (leagueId) => {
    // Reset error state and set loading
    set({ error: null, isLoading: true });

    try {
      const response = await getLeagueTeamsRequest(leagueId);

      // Update state with fetched teams
      set({
        teams: response.data.teams,
        isLoading: false,
      });

      return response.data;
    } catch (error) {
      // Extract error message from response or use default
      const message = error.response?.data?.message || "Failed to fetch teams";
      set({
        teams: [], // Clear teams on error
        error: message,
        isLoading: false,
      });
      throw new Error(message);
    }
  },

  /**
   * Fetch a single team by its ID
   * Does NOT update the teams array - returns the team directly
   * Used when viewing a specific team's details
   * @param {string} teamId - The team ID to fetch
   * @returns {Object} The team object
   */
  getTeamById: async (teamId) => {
    set({ error: null });

    try {
      const response = await getTeamByIdRequest(teamId);
      return response.data.team;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to fetch team";
      set({ error: message });
      throw new Error(message);
    }
  },

  /**
   * Create a new team in a league
   * Adds the new team to the local teams array after creation
   * @param {string} leagueId - The league to add the team to
   * @param {Object} teamData - Team data (name, etc.)
   * @returns {Object} Response data with success message and new team
   */
  createTeam: async (leagueId, teamData) => {
    set({ error: null, isLoading: true });

    try {
      const response = await createTeamRequest(leagueId, teamData);

      // Add the new team to the existing teams array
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

  /**
   * Update a team's information (name, coach, etc.)
   * Replaces the old team data with updated data in the teams array
   * @param {string} teamId - The team ID to update
   * @param {Object} teamData - Updated team data
   * @returns {Object} Response data with updated team
   */
  updateTeam: async (teamId, teamData) => {
    set({ error: null, isLoading: true });

    try {
      const response = await updateTeamRequest(teamId, teamData);

      // Find and replace the updated team in the array
      set((state) => ({
        teams: state.teams.map((team) =>
          team._id === response.data.team._id ? response.data.team : team,
        ),
        isLoading: false,
      }));

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to update team";
      set({
        error: message,
        isLoading: false,
      });
      throw new Error(message);
    }
  },

  /**
   * Delete a team (soft delete on backend)
   * Removes the team from the local teams array
   * @param {string} teamId - The team ID to delete
   * @returns {Object} Response data with success message
   */
  deleteTeam: async (teamId) => {
    set({ error: null, isLoading: true });

    try {
      const response = await deleteTeamRequest(teamId);

      // Filter out the deleted team from the array
      set((state) => ({
        teams: state.teams.filter((team) => team._id !== teamId),
        isLoading: false,
      }));

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to delete team";
      set({
        error: message,
        isLoading: false,
      });
      throw new Error(message);
    }
  },

  /**
   * Add a new player to a team's roster
   * The API returns the updated team with the new player
   * @param {string} teamId - The team to add the player to
   * @param {Object} playerData - Player data (name, jerseyNumber, contactInfo)
   * @returns {Object} Response data with updated team
   */
  addPlayerToTeam: async (teamId, playerData) => {
    set({ error: null, isLoading: true });

    try {
      const response = await addPlayerToTeamRequest(teamId, playerData);

      // Update the team in the array with the new player data
      set((state) => ({
        teams: state.teams.map((team) =>
          team._id === response.data.team._id ? response.data.team : team,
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

  /**
   * Update an existing player's information
   * @param {string} teamId - The team the player belongs to
   * @param {string} playerId - The player ID to update
   * @param {Object} playerData - Updated player data
   * @returns {Object} Response data with updated team
   */
  updatePlayer: async (teamId, playerId, playerData) => {
    set({ error: null, isLoading: true });

    try {
      const response = await updatePlayerRequest(teamId, playerId, playerData);

      // Update the team with the modified player
      set((state) => ({
        teams: state.teams.map((team) =>
          team._id === response.data.team._id ? response.data.team : team,
        ),
        isLoading: false,
      }));

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to update player";
      set({
        error: message,
        isLoading: false,
      });
      throw new Error(message);
    }
  },

  /**
   * Remove a player from a team's roster
   * @param {string} teamId - The team to remove the player from
   * @param {string} playerId - The player ID to remove
   * @returns {Object} Response data with updated team
   */
  removePlayerFromTeam: async (teamId, playerId) => {
    set({ error: null, isLoading: true });

    try {
      const response = await removePlayerRequest(teamId, playerId);

      // Update the team with the player removed
      set((state) => ({
        teams: state.teams.map((team) =>
          team._id === response.data.team._id ? response.data.team : team,
        ),
        isLoading: false,
      }));

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to remove player";
      set({
        error: message,
        isLoading: false,
      });
      throw new Error(message);
    }
  },

  getMyTeams: async () => {
    set({ error: null, isLoading: true });

    try {
      const response = await getMyTeamsRequest();

      set({
        myTeams: response.data.teams,
        isLoading: false,
      });

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to fetch your teams";

      set({
        myTeams: [],
        error: message,
        isLoading: false,
      });

      throw new Error(message);
    }
  },

  leaveTeam: async (teamId) => {
    set({ error: null, isLoading: true });

    try {
      const response = await leaveTeamRequest(teamId);

      // remove from BOTH teams and myTeams (important)
      set((state) => ({
        teams: state.teams.filter((team) => team._id !== teamId),
        myTeams: state.myTeams.filter((team) => team._id !== teamId),
        isLoading: false,
      }));

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to leave team";

      set({
        error: message,
        isLoading: false,
      });

      throw new Error(message);
    }
  },

  searchPlayers: async (params) => {
    set({ error: null, isLoading: true });
    try {
      const response = await searchPlayersRequest(params);
      set({ searchedPlayers: response.data.players, isLoading: false });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to search players";
      set({ searchedPlayers: [], error: message, isLoading: false });
      throw new Error(message);
    }
  },

  /**
   * Record a goal for a player and update the game score
   * @param {string} teamId - The team ID
   * @param {string} playerId - The player ID
   * @param {string} gameId - The game ID
   * @returns {Object} Response data with updated player and game info
   */
  recordPlayerGoal: async (teamId, playerId, gameId) => {
    set({ error: null, isLoading: true });

    try {
      const response = await recordPlayerGoalRequest(teamId, playerId, gameId);

      // Update the team with the player's new goal count
      set((state) => ({
        teams: state.teams.map((team) =>
          team._id === teamId
            ? {
                ...team,
                players: team.players.map((player) =>
                  player._id === playerId
                    ? { ...player, goals: response.data.player.goals }
                    : player,
                ),
              }
            : team,
        ),
        isLoading: false,
      }));

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to record goal";
      set({
        error: message,
        isLoading: false,
      });
      throw new Error(message);
    }
  },

  /**
   * Reverse a goal for a player and update the game score
   * @param {string} teamId - The team ID
   * @param {string} playerId - The player ID
   * @param {string} gameId - The game ID
   * @returns {Object} Response data with updated player and game info
   */
  reversePlayerGoal: async (teamId, playerId, gameId) => {
    set({ error: null, isLoading: true });

    try {
      const response = await reversePlayerGoalRequest(teamId, playerId, gameId);

      // Update the team with the player's new goal count
      set((state) => ({
        teams: state.teams.map((team) =>
          team._id === teamId
            ? {
                ...team,
                players: team.players.map((player) =>
                  player._id === playerId
                    ? { ...player, goals: response.data.player.goals }
                    : player
                ),
              }
            : team
        ),
        isLoading: false,
      }));

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to reverse goal";
      set({
        error: message,
        isLoading: false,
      });
      throw new Error(message);
    }
  },

  /**
   * Record a penalty for a player
   * @param {string} teamId - The team ID
   * @param {string} playerId - The player ID
   * @param {string} gameId - The game ID
   * @returns {Object} Response data with updated player info
   */
  recordPlayerPenalty: async (teamId, playerId, gameId) => {
    set({ error: null, isLoading: true });

    try {
      const response = await recordPlayerPenaltyRequest(teamId, playerId, gameId);

      // Update the team with the player's new penalty count
      set((state) => ({
        teams: state.teams.map((team) =>
          team._id === teamId
            ? {
                ...team,
                players: team.players.map((player) =>
                  player._id === playerId
                    ? { ...player, penTaken: response.data.player.penTaken }
                    : player
                ),
              }
            : team
        ),
        isLoading: false,
      }));

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to record penalty";
      set({
        error: message,
        isLoading: false,
      });
      throw new Error(message);
    }
  },

  /**
   * Reverse a penalty for a player
   * @param {string} teamId - The team ID
   * @param {string} playerId - The player ID
   * @param {string} gameId - The game ID
   * @returns {Object} Response data with updated player info
   */
  reversePlayerPenalty: async (teamId, playerId, gameId) => {
    set({ error: null, isLoading: true });

    try {
      const response = await reversePlayerPenaltyRequest(teamId, playerId, gameId);

      // Update the team with the player's new penalty count
      set((state) => ({
        teams: state.teams.map((team) =>
          team._id === teamId
            ? {
                ...team,
                players: team.players.map((player) =>
                  player._id === playerId
                    ? { ...player, penTaken: response.data.player.penTaken }
                    : player
                ),
              }
            : team
        ),
        isLoading: false,
      }));

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to reverse penalty";
      set({
        error: message,
        isLoading: false,
      });
      throw new Error(message);
    }
  },

  /**
   * Clear any stored error message
   * Useful for resetting error state before retrying an action
   */
  clearError: () => set({ error: null }),
}));
