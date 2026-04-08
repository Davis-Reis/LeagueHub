import { create } from "zustand";
import {
  createAnnouncementRequest,
  getTeamAnnouncementsRequest,
  deleteAnnouncementRequest,
} from "../apis/announcement.api";

export const useAnnouncementStore = create((set) => ({
  announcements: [],
  total: 0,
  isLoading: false,
  error: null,

  getTeamAnnouncements: async (teamId, limit = 20, offset = 0) => {
    set({ isLoading: true, error: null });
    try {
      const res = await getTeamAnnouncementsRequest(teamId, limit, offset);
      set({
        announcements: res.data.announcements || [],
        total: res.data.total || 0,
        isLoading: false,
      });
      return res.data.announcements;
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to fetch announcements";
      set({ isLoading: false, error: msg });
      throw new Error(msg);
    }
  },

  createAnnouncement: async (teamId, data) => {
    set({ isLoading: true, error: null });
    try {
      const res = await createAnnouncementRequest(teamId, data);
      set((state) => ({
        announcements: [res.data.announcement, ...state.announcements],
        total: state.total + 1,
        isLoading: false,
      }));
      return res.data.announcement;
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to post announcement";
      set({ isLoading: false, error: msg });
      throw new Error(msg);
    }
  },

  deleteAnnouncement: async (announcementId) => {
    set({ isLoading: true, error: null });
    try {
      await deleteAnnouncementRequest(announcementId);
      set((state) => ({
        announcements: state.announcements.filter((a) => a._id !== announcementId),
        total: state.total - 1,
        isLoading: false,
      }));
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to delete announcement";
      set({ isLoading: false, error: msg });
      throw new Error(msg);
    }
  },

  clearAnnouncements: () => set({ announcements: [], total: 0 }),
}));
