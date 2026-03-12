import API from "../libs/axios";
export const allLeaguesRequest = () => API.get("leagues/");
export const getLeagueByIdRequest = (leagueId) => API.get(`leagues/league/${leagueId}`);
export const createLeagueRequest = (leagueData) => API.post("leagues/", leagueData);
export const updateLeagueRequest = (leagueId, leagueData) =>
                                     API.patch(`leagues/${leagueId}`, leagueData);
export const deleteLeagueRequest = (leagueId) => API.delete(`leagues/${leagueId}`);
export const adminLeaguesRequest = (userId) => API.get(`leagues/admin/${userId}`);