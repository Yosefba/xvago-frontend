// lib/api/client.ts
import axios from 'axios';

const API_BASE = `${process.env.NEXT_PUBLIC_API_URL}/api`;

export const http = axios.create({
  baseURL: API_BASE,
  timeout: 30_000,
  withCredentials: true, // crucial for HttpOnly cookies / CSRF
});

// Interceptor to attach JWT token from cookies (handled automatically by browser)
// or from custom headers if needed
http.interceptors.request.use((cfg) => {
  // X-XSRF-Token header is automatically added by axios when withCredentials is true
  // The JWT token will be sent via HttpOnly cookie automatically
  cfg.withCredentials = true;
  return cfg;
});

// Optional: Add response interceptor for error handling
http.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 errors globally if needed
    if (error.response?.status === 401) {
      // Could trigger logout or redirect to login
      console.warn('Unauthorized request');
    }
    return Promise.reject(error);
  }
);
