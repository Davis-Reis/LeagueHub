import API from "../libs/axios";

export const saveAttendanceRequest = (gameId, data) =>
  API.put(`attendance/games/${gameId}`, data);

export const getGameAttendanceRequest = (gameId, teamId) =>
  API.get(`attendance/games/${gameId}${teamId ? `?teamId=${teamId}` : ""}`);

export const getPlayerAttendanceRequest = (teamId, playerId, from, to) => {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const qs = params.toString();
  return API.get(`attendance/teams/${teamId}/players/${playerId}${qs ? `?${qs}` : ""}`);
};
