import API from "../libs/axios";

export const getAnnouncementsRequest = (leagues) => 
  API.get(`/announcements?leagues=${leagues}`);

export const getClubAnnouncementsRequest = () => 
  API.get("/announcements/my-club");
