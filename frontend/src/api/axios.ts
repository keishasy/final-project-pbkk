import axios from "axios";

// backend URL
const BASE =
  (import.meta as any).env?.VITE_API_BASE_URL || "http://localhost:3000";

// axios instance
const api = axios.create({
  baseURL: BASE,
  timeout: 10000, // request timeout
});

// attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // add Bearer token
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api; // export client
