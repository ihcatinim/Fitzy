import axios from 'axios';

const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
const currentProtocol = typeof window !== 'undefined' && window.location.protocol === 'https:' ? 'https:' : 'http:';
const defaultApiUrl = `${currentProtocol}//${currentHost}:4000/api`;
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || defaultApiUrl,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': '1'
  }
});

api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('fitzy.admin.token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.data instanceof FormData) delete config.headers['Content-Type'];
  return config;
});

api.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401) {
    sessionStorage.removeItem('fitzy.admin.token');
    sessionStorage.removeItem('fitzy.admin.user');
  }
  return Promise.reject(new Error(error.response?.data?.error?.message || error.response?.data?.message || error.message || 'API request failed'));
});

export default api;
