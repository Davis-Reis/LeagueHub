import API from "../libs/axios";
export const allLeaguesRequest = () => API.get("leagues/");
export const getLeagueByIdRequest = (leagueId) =>
  API.get(`leagues/${leagueId}`);
export const createLeagueRequest = (leagueData) =>
  API.post("leagues/", leagueData);
export const updateLeagueRequest = (leagueId, leagueData) =>
  API.patch(`leagues/${leagueId}`, leagueData);
export const deleteLeagueRequest = (leagueId) =>
  API.delete(`leagues/${leagueId}`);
export const adminLeaguesRequest = (userId) =>
  API.get(`leagues/admin/${userId}`);
export const generateLeagueScheduleRequest = (leagueId) =>
  API.post(`leagues/${leagueId}/generate-schedule`);
export const checkLeagueRoleRequest = (leagueId) =>
  API.get(`/leagues/${leagueId}/membership/me`);
export const getMyLeaguesRequest = (role) =>
  API.get(`leagues/my/memberships${role ? `?role=${role}` : ""}`);
export const getLeagueCoachesRequest = (leagueId) =>
  API.get(`leagues/${leagueId}/coaches`);
