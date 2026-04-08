import { create } from "zustand";
import { getAnnouncementsRequest, getClubAnnouncementsRequest } from "../apis/announcements.api";

export const useAnnouncementStore = create((set) => ({
  announcements: [],
  clubAnnouncements: [],
  clubTeams: [],
  isLoading: false,
  error: null,

  getAnnouncements: async (leaguesStr, background = false) => {
    if (!background) set({ isLoading: true, error: null });
    
    try {
      const response = await getAnnouncementsRequest(leaguesStr);
      set({ announcements: response.data.announcements, isLoading: false, error: null });
    } catch (error) {
      if (!background) {
        set({
          isLoading: false,
          error: error.response?.data?.message || "Failed to load announcements",
        });
      }
      throw error;
    }
  },

  getClubAnnouncements: async (background = false) => {
    if (!background) set({ isLoading: true, error: null });
    try {
      const response = await getClubAnnouncementsRequest();
      set({
        clubAnnouncements: response.data.announcements,
        clubTeams: response.data.teams,
        isLoading: false,
        error: null,
      });
      return response.data;
    } catch (error) {
      if (!background) {
        set({ isLoading: false, error: error.response?.data?.message || "Failed to load club announcements" });
      }
      throw error;
    }
  },
}));
