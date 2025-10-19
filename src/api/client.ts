// src/api/client.ts
import axios from 'axios';

const API_BASE = `${import.meta.env.VITE_REACT_APP_API_URL}/api` ; // <-- adjust if your backend lives under a different base

export const http = axios.create({
  baseURL: API_BASE,
  timeout: 30_000,
  withCredentials: true
});

// --------------  Interceptors (optional) ---------------
// Attach JWT token (or any auth) to every request
http.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('accessToken');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  cfg.withCredentials = true;
  return cfg;
});
