/**
 * game.api.js
 *
 * API request functions for game/schedule-related endpoints.
 * Handles schedule generation, game fetching, and score updates.
 */

import API from "../libs/axios";

/**
 * Fetch all games for a specific league
 * @param {string} leagueId - The league's MongoDB ID
 */
export const getGamesByLeagueIdRequest = (leagueId) =>
  API.get(`games/leagues/${leagueId}`);

/** League games/schedule without auth (public league page) */
export const getGamesByLeagueIdPublicRequest = (leagueId) =>
  API.get(`games/leagues/${leagueId}/public`);

/**
 * Generate a round-robin schedule for a league
 * @param {string} leagueId - The league's MongoDB ID
 */
export const generateScheduleRequest = (leagueId) =>
  API.post(`games/leagues/${leagueId}/generate`);

/**
 * Get upcoming scheduled games for a league
 * @param {string} leagueId - The league's MongoDB ID
 * @param {number} limit - Maximum number of games to return
 */
export const getUpcomingGamesRequest = (leagueId, limit = 10) =>
  API.get(`games/leagues/${leagueId}/upcoming?limit=${limit}`);

/**
 * League standings table (wins, losses, points, etc.)
 * @param {string} leagueId - The league's MongoDB ID
 */
export const getLeagueStandingsRequest = (leagueId) =>
  API.get(`games/leagues/${leagueId}/standings`);

/** Public standings (no login) — same payload as authenticated route */
export const getLeagueStandingsPublicRequest = (leagueId) =>
  API.get(`games/leagues/${leagueId}/standings/public`);

/**
 * Update the score for a specific game
 * @param {string} gameId - The game's MongoDB ID
 * @param {object} scoreData - Object containing scoreHome, scoreAway, and optional status
 */
export const updateGameScoreRequest = (gameId, scoreData) =>
  API.put(`games/${gameId}/score`, scoreData);

/**
 * Update the score for a specific game
 * @param {string} gameId - The game's MongoDB ID
 * @param {object} detailsData - Object containing scoreHome, scoreAway, and optional status
 */
export const updateGameDetailsRequest = (gameId, detailsData) =>
  API.put(`games/${gameId}/details`, detailsData);

/**
 * Clear all games for a league (delete schedule)
 * @param {string} leagueId - The league's MongoDB ID
 */
export const clearScheduleRequest = (leagueId) =>
  API.delete(`games/leagues/${leagueId}`);

/**
 * Start a live game
 * @param {string} gameId - The game's MongoDB ID
 */
export const startLiveGameRequest = (gameId) =>
  API.put(`games/${gameId}/start`);

/**
 * End a live game
 * @param {string} gameId - The game's MongoDB ID
 */
export const endLiveGameRequest = (gameId) =>
  API.put(`games/${gameId}/end`);

/**
 * Get all live games (public)
 */
export const getLiveGamesRequest = () =>
  API.get(`games/live`);

/**
 * Add an event (e.g. goal scorer) to a game
 */
export const addGameEventRequest = (gameId, payload) =>
  API.post(`games/${gameId}/events`, payload);

/**
 * Remove an event (e.g. rescind goal) from a game
 */
export const removeGameEventRequest = (gameId, eventId) =>
  API.delete(`games/${gameId}/events/${eventId}`);

/**
 * Get event log for a specific game
 * @param {string} gameId - The game's MongoDB ID
 */
export const getGameEventsRequest = (gameId) =>
  API.get(`games/${gameId}/events`);
