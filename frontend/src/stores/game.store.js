/**
 * game.store.js
 *
 * Zustand store for game/schedule state management.
 * Manages games array, loading states, and schedule operations.
 */

import { create } from "zustand";
import {
  getGamesByLeagueIdRequest,
  generateScheduleRequest,
  getUpcomingGamesRequest,
  getLeagueStandingsRequest,
  updateGameScoreRequest,
  updateGameDetailsRequest,
  clearScheduleRequest,
  startLiveGameRequest,
  endLiveGameRequest,
  getLiveGamesRequest,
  addGameEventRequest,
  removeGameEventRequest,
  getGameEventsRequest,
} from "../apis/game.api";

export const useGameStore = create((set, get) => ({
  // State
  games: [], // All games for current league
  upcomingGames: [], // Filtered upcoming games
  liveGames: [], // Live games for landing page
  leagueStandings: [], // Last fetched standings rows for current league context
  isLoading: false, // Loading state for async operations
  error: null, // Error message if any operation fails

  /**
   * Fetch all games for a specific league
   * Sorts by week and date
   */
  getGamesByLeagueId: async (leagueId) => {
    set({ isLoading: true, error: null });

    try {
      const response = await getGamesByLeagueIdRequest(leagueId);
      set({
        games: response.data.games || [],
        mode: response.data.mode || "league",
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

  /**
   * Generate a round-robin schedule for a league
   * Creates games for all team matchups
   */
  generateSchedule: async (leagueId) => {
    set({ isLoading: true, error: null });

    try {
      const response = await generateScheduleRequest(leagueId);
      set({
        games: response.data.games || [],
        isLoading: false,
      });

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to generate schedule";

      set({
        isLoading: false,
        error: message,
      });

      throw new Error(message);
    }
  },

  /**
   * Fetch upcoming games (future scheduled games)
   */
  getUpcomingGames: async (leagueId, limit = 10) => {
    set({ isLoading: true, error: null });

    try {
      const response = await getUpcomingGamesRequest(leagueId, limit);
      set({
        upcomingGames: response.data.games || [],
        isLoading: false,
      });

      return response.data.games;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to fetch upcoming games";

      set({
        upcomingGames: [],
        isLoading: false,
        error: message,
      });

      throw new Error(message);
    }
  },

  /**
   * Fetch computed league standings (rank, GP, W-D-L, GF-GA-GD, points).
   * Does not toggle global isLoading (safe to call alongside getGamesByLeagueId).
   */
  getLeagueStandings: async (leagueId) => {
    try {
      const response = await getLeagueStandingsRequest(leagueId);
      const standings = response.data.standings || [];
      set({ leagueStandings: standings, error: null });
      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to fetch standings";
      set({ leagueStandings: [], error: message });
      throw new Error(message);
    }
  },

  /**
   * Update a game's score
   * Also updates the game in local state
   */
  updateGameScore: async (gameId, scoreData) => {
    set({ isLoading: true, error: null });

    try {
      const response = await updateGameScoreRequest(gameId, scoreData);
      const updatedGame = response.data.game;

      // Update the game in local state
      set((state) => ({
        games: state.games.map((g) => (g._id === gameId ? updatedGame : g)),
        isLoading: false,
      }));

      return updatedGame;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to update score";

      set({
        isLoading: false,
        error: message,
      });

      throw new Error(message);
    }
  },

  /**
   * Update a game's schedule details
   * Also updates the game in local state
   */
  updateGameDetails: async (gameId, detailsData) => {
    set({ isLoading: true, error: null });

    try {
      const response = await updateGameDetailsRequest(gameId, detailsData);
      const updatedGame = response.data.game;

      set((state) => ({
        games: state.games.map((g) => (g._id === gameId ? updatedGame : g)),
        upcomingGames: state.upcomingGames.map((g) =>
          g._id === gameId ? updatedGame : g,
        ),
        isLoading: false,
      }));

      return updatedGame;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to update game details";

      set({
        isLoading: false,
        error: message,
      });

      throw new Error(message);
    }
  },

  /**
   * Clear all games for a league (delete schedule)
   */
  clearSchedule: async (leagueId) => {
    set({ isLoading: true, error: null });

    try {
      const response = await clearScheduleRequest(leagueId);
      set({
        games: [],
        upcomingGames: [],
        isLoading: false,
      });

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to clear schedule";

      set({
        isLoading: false,
        error: message,
      });

      throw new Error(message);
    }
  },

  /**
   * Start a live game
   */
  startLiveGame: async (gameId) => {
    set({ isLoading: true, error: null });

    try {
      const response = await startLiveGameRequest(gameId);
      const updatedGame = response.data.game;

      // Update the game in local state
      set((state) => ({
        games: state.games.map((g) => (g._id === gameId ? updatedGame : g)),
        isLoading: false,
      }));

      return updatedGame;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to start live game";

      set({
        isLoading: false,
        error: message,
      });

      throw new Error(message);
    }
  },

  /**
   * End a live game
   */
  endLiveGame: async (gameId) => {
    set({ isLoading: true, error: null });

    try {
      const response = await endLiveGameRequest(gameId);
      const updatedGame = response.data.game;

      // Update the game in local state
      set((state) => ({
        games: state.games.map((g) => (g._id === gameId ? updatedGame : g)),
        isLoading: false,
      }));

      return updatedGame;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to end live game";

      set({
        isLoading: false,
        error: message,
      });

      throw new Error(message);
    }
  },

  /**
   * Get all live games
   */
  getLiveGames: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await getLiveGamesRequest();
      set({
        liveGames: response.data.games || [],
        isLoading: false,
      });

      return response.data.games;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to fetch live games";

      set({
        isLoading: false,
        error: message,
      });

      throw new Error(message);
    }
  },

  /**
   * Log a new game event (like a goal scorer)
   */
  addGameEvent: async (gameId, payload) => {
    set({ isLoading: true, error: null });

    try {
      const response = await addGameEventRequest(gameId, payload);
      const updatedGame = response.data.game;

      set((state) => ({
        games: state.games.map((g) => (g._id === gameId ? updatedGame : g)),
        liveGames: state.liveGames.map((g) => (g._id === gameId ? updatedGame : g)),
        isLoading: false,
      }));

      return updatedGame;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to add game event";

      set({
        isLoading: false,
        error: message,
      });

      throw new Error(message);
    }
  },

  /**
   * Rescind a game event
   */
  removeGameEvent: async (gameId, eventId) => {
    set({ isLoading: true, error: null });

    try {
      const response = await removeGameEventRequest(gameId, eventId);
      const updatedGame = response.data.game;

      set((state) => ({
        games: state.games.map((g) => (g._id === gameId ? updatedGame : g)),
        liveGames: state.liveGames.map((g) => (g._id === gameId ? updatedGame : g)),
        isLoading: false,
      }));

      return updatedGame;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to remove game event";

      set({
        isLoading: false,
        error: message,
      });

      throw new Error(message);
    }
  },

  /**
   * Get event log for a specific game
   */
  getGameEvents: async (gameId) => {
    set({ isLoading: true, error: null });

    try {
      const response = await getGameEventsRequest(gameId);
      set({
        isLoading: false,
      });

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to fetch game events";

      set({
        isLoading: false,
        error: message,
      });

      throw new Error(message);
    }
  },

  // Clear games from local state
  clearGames: () => set({ games: [], upcomingGames: [] }),

  // Clear error state
  clearError: () => set({ error: null }),
}));
