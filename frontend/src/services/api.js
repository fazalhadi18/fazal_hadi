import axios from 'axios';

export const TOKEN_KEY = 'fh_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLogin = err.config?.url?.includes('/auth/login');
    if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY) && !isLogin) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('fh:logout'));
    }
    return Promise.reject(err);
  }
);

export const errMsg = (err) => {
  const responseData = err.response?.data;
  // Direct Cloudinary uploads return their validation details under `error.message`,
  // while API responses use the top-level `message` field.
  const message = responseData?.message || responseData?.error?.message;
  if (message) return message;
  if (err.code === 'ERR_NETWORK') return 'Cannot reach the server. Check your connection.';
  if (err.response?.status) return `Upload failed (HTTP ${err.response.status}). Please try again.`;
  return err.message || 'Something went wrong';
};

export default api;
