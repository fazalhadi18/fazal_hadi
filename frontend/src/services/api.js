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

export const errMsg = (err) =>
  err.response?.data?.message || (err.code === 'ERR_NETWORK' ? 'Cannot reach the server. Check your connection.' : err.message) || 'Something went wrong';

export default api;
