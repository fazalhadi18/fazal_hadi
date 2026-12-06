import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(authService.hasToken());

  // Restore the session on page load.
  useEffect(() => {
    if (!authService.hasToken()) return;
    authService.me().then(setAdmin).catch(() => setAdmin(null)).finally(() => setLoading(false));
  }, []);

  // The API layer fires this when a token expires.
  useEffect(() => {
    const onLogout = () => setAdmin(null);
    window.addEventListener('fh:logout', onLogout);
    return () => window.removeEventListener('fh:logout', onLogout);
  }, []);

  const login = useCallback(async (email, password) => setAdmin(await authService.login(email, password)), []);
  const logout = useCallback(async () => { await authService.logout(); setAdmin(null); }, []);

  return <AuthContext.Provider value={{ admin, loading, login, logout }}>{children}</AuthContext.Provider>;
}
