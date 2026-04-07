import API from "../libs/axios";

export const createAnnouncementRequest = (teamId, data) =>
  API.post(`announcements/teams/${teamId}`, data);

export const getTeamAnnouncementsRequest = (teamId, limit = 20, offset = 0) =>
  API.get(`announcements/teams/${teamId}?limit=${limit}&offset=${offset}`);

export const deleteAnnouncementRequest = (announcementId) =>
  API.delete(`announcements/${announcementId}`);
