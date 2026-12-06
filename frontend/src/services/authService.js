import api, { TOKEN_KEY } from './api';

export const authService = {
  async login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    return data.admin;
  },
  async me() {
    const { data } = await api.get('/auth/me');
    return data.admin;
  },
  async logout() {
    try { await api.post('/auth/logout'); } catch { /* token is discarded either way */ }
    localStorage.removeItem(TOKEN_KEY);
  },
  hasToken: () => Boolean(localStorage.getItem(TOKEN_KEY)),
  changePassword: (currentPassword, newPassword) => api.put('/auth/password', { currentPassword, newPassword }),
};
