/**
 * team.api.js
 *
 * API request functions for team-related endpoints.
 * All requests are authenticated via the axios instance.
 */

import API from "../libs/axios";

// Fetch all teams for a specific league
export const getLeagueTeamsRequest = (leagueId) =>
  API.get(`teams/league/${leagueId}`);

/** League team list without auth (public league page) */
export const getLeagueTeamsPublicRequest = (leagueId) =>
  API.get(`teams/league/${leagueId}/public`);

// Fetch a single team by its ID
export const getTeamByIdRequest = (teamId) => API.get(`teams/${teamId}`);

// Create a new team in a league
export const createTeamRequest = (leagueId, teamData) =>
  API.post(`teams/league/${leagueId}`, teamData);

// Update team information (name, coach)
export const updateTeamRequest = (teamId, teamData) =>
  API.put(`teams/${teamId}`, teamData);

// Delete a team (soft delete)
export const deleteTeamRequest = (teamId) => API.delete(`teams/${teamId}`);

// Add a new player to a team's roster
export const addPlayerToTeamRequest = (teamId, playerData) =>
  API.post(`teams/${teamId}/players`, playerData);

// Update an existing player's information
export const updatePlayerRequest = (teamId, playerId, playerData) =>
  API.put(`teams/${teamId}/players/${playerId}`, playerData);

// Remove a player from a team's roster
export const removePlayerRequest = (teamId, playerId) =>
  API.delete(`teams/${teamId}/players/${playerId}`);

// Fetch teams the logged-in user belongs to
export const getMyTeamsRequest = () => API.get("teams/my-teams");

// Leave a team (current user)
export const leaveTeamRequest = (teamId) => API.delete(`teams/${teamId}/leave`);

// Search for players across leagues and clubs
export const searchPlayersRequest = (params) => {
  const query = new URLSearchParams();
  if (params.league) query.append("league", params.league);
  if (params.club) query.append("club", params.club);
  if (params.position) query.append("position", params.position);
  return API.get(`teams/search-players?${query.toString()}`);
};

// Record a goal for a player
export const recordPlayerGoalRequest = (teamId, playerId, gameId) =>
  API.post(`teams/${teamId}/players/${playerId}/goal`, { gameId });

// Reverse a goal for a player
export const reversePlayerGoalRequest = (teamId, playerId, gameId) =>
  API.post(`teams/${teamId}/players/${playerId}/reverse-goal`, { gameId });

// Record a penalty for a player
export const recordPlayerPenaltyRequest = (teamId, playerId, gameId) =>
  API.post(`teams/${teamId}/players/${playerId}/penalty`, { gameId });

// Reverse a penalty for a player
export const reversePlayerPenaltyRequest = (teamId, playerId, gameId) =>
  API.post(`teams/${teamId}/players/${playerId}/reverse-penalty`, { gameId });
