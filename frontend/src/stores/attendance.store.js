import { create } from "zustand";
import {
  saveAttendanceRequest,
  getGameAttendanceRequest,
  getPlayerAttendanceRequest,
} from "../apis/attendance.api";

export const useAttendanceStore = create((set) => ({
  attendance: [],
  counts: { present: 0, absent: 0, unknown: 0 },
  playerHistory: null,
  isLoading: false,
  error: null,

  getGameAttendance: async (gameId, teamId) => {
    set({ isLoading: true, error: null });
    try {
      const res = await getGameAttendanceRequest(gameId, teamId);
      set({
        attendance: res.data.attendance || [],
        counts: res.data.counts || { present: 0, absent: 0, unknown: 0 },
        isLoading: false,
      });
      return res.data;
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to fetch attendance";
      set({ isLoading: false, error: msg });
      throw new Error(msg);
    }
  },

  saveAttendance: async (gameId, teamId, records) => {
    set({ isLoading: true, error: null });
    try {
      const res = await saveAttendanceRequest(gameId, { teamId, records });
      set({
        attendance: res.data.attendance || [],
        isLoading: false,
      });

      const counts = { present: 0, absent: 0, unknown: 0 };
      (res.data.attendance || []).forEach((a) => {
        counts[a.status] = (counts[a.status] || 0) + 1;
      });
      set({ counts });

      return res.data;
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to save attendance";
      set({ isLoading: false, error: msg });
      throw new Error(msg);
    }
  },

  getPlayerAttendance: async (teamId, playerId, from, to) => {
    set({ isLoading: true, error: null });
    try {
      const res = await getPlayerAttendanceRequest(teamId, playerId, from, to);
      set({
        playerHistory: res.data,
        isLoading: false,
      });
      return res.data;
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to fetch player attendance";
      set({ isLoading: false, error: msg });
      throw new Error(msg);
    }
  },

  clearAttendance: () =>
    set({ attendance: [], counts: { present: 0, absent: 0, unknown: 0 }, playerHistory: null }),
}));
