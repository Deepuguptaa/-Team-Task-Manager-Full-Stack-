import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '';

// If no explicit API_URL is set, use relative URLs (works when frontend and backend are served from same origin)
const baseURL = API_URL || '';

const api = axios.create({
  baseURL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;