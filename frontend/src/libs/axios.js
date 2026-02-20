import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  timeout: 30000,
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    // Timeout
    if (error.code === "ECONNABORTED") {
      console.error("Request timeout. Please try again.");
      return Promise.reject(error);
    }

    const status = error.response?.status;

    const url = error.config?.url || "";
    const isAuthCheck =
      url.includes("/auth/check-auth") || url.includes("/auth/me");

    // Unauthorized
    if (status === 401 && !isAuthCheck) {
      // Avoid redirect loops
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    if (status === 500) {
      console.error("Server error. Please try again.");
    }

    return Promise.reject(error);
  },
);

export default API;
