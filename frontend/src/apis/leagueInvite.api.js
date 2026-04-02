/**
 * leagueInvite.api.js
 *
 * API request functions for league invite endpoints.
 */

import API from "../libs/axios";

// create a new invite for a specific league
export const createLeagueInviteRequest = (leagueId, inviteData) =>
  API.post(`leagues/${leagueId}/invites`, inviteData);

// validate an invite token from email link
export const validateLeagueInviteRequest = (token) =>
  API.get(`invites/validate?token=${encodeURIComponent(token)}`);

// accept an invite after login
export const acceptLeagueInviteRequest = (token) =>
  API.post(`invites/accept`, { token });
