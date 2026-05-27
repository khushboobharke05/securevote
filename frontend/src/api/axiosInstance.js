// src/api/axiosInstance.js
import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://localhost:8095",
});

// 🔥 Attach token automatically
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = token;
  }

  return config;
});

// axiosInstance.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       localStorage.removeItem("token");

//       toast.error("Session expired. Please login again");

//       setTimeout(() => {
//         window.location.href = "/auth/login";
//       }, 1000);
//     }

//     return Promise.reject(error);
//   }
// );

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const publicRoutes = [
      "/auth/login",
      "/auth/signup",
      "/auth/forgot-password",
      "/auth/reset-password",
      "/auth/logout",
    ];

    const isPublicRequest = publicRoutes.some((route) =>
      error.config?.url?.includes(route)
    );

    if (error.response?.status === 401 && !isPublicRequest) {
      localStorage.removeItem("token");

      toast.error("Session expired. Please login again");

      setTimeout(() => {
        window.location.href = "/auth/login";
      }, 1000);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;