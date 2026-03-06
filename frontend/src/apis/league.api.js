import API from "../libs/axios";
export const leaguesRequest = () => API.get("/leagues/");