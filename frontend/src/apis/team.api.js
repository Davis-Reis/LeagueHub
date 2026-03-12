import API from "../libs/axios";

export const getLeagueTeamsRequest = (leagueId) =>
  API.get(`teams/league/${leagueId}`);

export const createTeamRequest = (leagueId, teamData) =>
  API.post(`teams/league/${leagueId}`, teamData);

export const addPlayerToTeamRequest = (teamId, playerData) =>
  API.post(`teams/${teamId}/players`, playerData);