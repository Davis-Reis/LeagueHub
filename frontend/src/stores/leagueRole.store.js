import { create } from "zustand";
import { checkLeagueRoleRequest } from "../apis/league.api";

export const useLeagueRoleStore = create((set, get) => ({
  membershipsByLeague: {},
  isLoading: false,
  error: null,

  fetchMembership: async (leagueId) => {
    try {
      set({ isLoading: true, error: null });

      const response = await checkLeagueRoleRequest(leagueId);

      const membership = response.data.membership;

      set((state) => ({
        membershipsByLeague: {
          ...state.membershipsByLeague,
          [leagueId]: membership,
        },
        isLoading: false,
      }));
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || "Failed to fetch membership",
      });
    }
  },

  clearMemberships: () => set({ membershipsByLeague: {}, error: null }),

  getRole: (leagueId) => {
    return get().membershipsByLeague[leagueId]?.role || null;
  },

  hasRole: (leagueId, allowedRoles) => {
    const role = get().membershipsByLeague[leagueId]?.role;
    return role ? allowedRoles.includes(role) : false;
  },
}));
