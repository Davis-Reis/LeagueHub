import API from "../libs/axios";
export const leaguesRequest = () => API.get("leagues/");
export const createLeagueRequest = (leagueData) => API.post("leagues/", leagueData);