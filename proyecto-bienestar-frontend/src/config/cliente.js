import axios from "axios";

export const API_URL = "http://127.0.0.1:8001";

export const cliente = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

cliente.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});