import API from "../libs/axios";

export const signupRequest = (data) => API.post("/auth/signup", data);
export const verifyEmailRequest = (data) =>
  API.post("/auth/verify-email", data);
export const loginRequest = (data) => API.post("/auth/login", data);
export const logoutRequest = () => API.post("/auth/logout");
export const checkAuthRequest = () => API.get("/auth/check-auth");
export const getProfileStatsRequest = () => API.get("/auth/profile/stats");
export const setSeasonTargetRequest = (data) => API.put("/auth/profile/target", data);
