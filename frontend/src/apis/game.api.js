import API from "../libs/axios";

export const getGamesByLeagueIdRequest = (leagueId) =>
  API.get(`games/leagues/${leagueId}`);
