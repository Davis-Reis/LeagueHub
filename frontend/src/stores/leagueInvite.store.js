/**
 * leagueInvite.store.js
 *
 * Zustand store for league invite state management.
 */

import { create } from "zustand";
import {
  createLeagueInviteRequest,
  validateLeagueInviteRequest,
  acceptLeagueInviteRequest,
} from "../apis/leagueInvite.api";

export const useLeagueInviteStore = create((set) => ({
  invite: null,
  error: null,
  isLoading: false,

  // create a new invite
  createLeagueInvite: async (leagueId, inviteData) => {
    set({ isLoading: true, error: null });

    try {
      const response = await createLeagueInviteRequest(leagueId, inviteData);

      set({
        isLoading: false,
      });

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to send invite.";
      set({
        isLoading: false,
        error: message,
      });
      throw new Error(message);
    }
  },

  // validate invite from token
  validateLeagueInvite: async (token) => {
    set({ isLoading: true, error: null, invite: null });

    try {
      const response = await validateLeagueInviteRequest(token);

      set({
        invite: response.data.invite,
        isLoading: false,
      });

      return response.data.invite;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to validate invite.";
      set({
        isLoading: false,
        error: message,
        invite: null,
      });
      throw new Error(message);
    }
  },

  // accept invite
  acceptLeagueInvite: async (token) => {
    set({ isLoading: true, error: null });

    try {
      const response = await acceptLeagueInviteRequest(token);

      set({
        isLoading: false,
      });

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to accept invite.";
      set({
        isLoading: false,
        error: message,
      });
      throw new Error(message);
    }
  },

  clearInviteError: () => set({ error: null }),
  clearInviteState: () => set({ invite: null, error: null }),
}));
