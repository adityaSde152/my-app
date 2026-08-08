import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { registerInterceptors } from '../api/interceptors';
import * as authApi from '../api/endpoints/auth';

const AuthContext = createContext(null);

/**
 * Holds the current user + access token.
 *
 * SECURITY NOTE: the access token is kept ONLY in React state (memory),
 * never in localStorage/sessionStorage. localStorage is readable by any
 * script on the page, so a single XSS bug would leak every session
 * instantly. Keeping the token in memory means a page refresh loses it —
 * that's intentional; refresh is meant to happen via a silent call using
 * an httpOnly, Secure, SameSite=strict refresh cookie that JS can never
 * read at all (see /server/controllers/authController.js).
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const getToken = useCallback(() => token, [token]);

  const logout = useCallback(async () => {
    setUser(null);
    setToken(null);
    // try { await authApi.logoutUser(); } catch (_) { /* clear local state regardless */ }
  }, []);

  useEffect(() => {
    const unregister = registerInterceptors(getToken, logout);
    return unregister;
  }, [getToken, logout]);

  // On first load, attempt a silent refresh using the httpOnly cookie.
  // Left inert until the backend is connected (see api/endpoints/auth.js).
  useEffect(() => {
    (async () => {
      try {
        // const { user: freshUser, accessToken } = await authApi.refreshAccessToken();
        // setUser(freshUser);
        // setToken(accessToken);
      } catch (_) {
        // no valid session — stay logged out
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (credentials) => {
    const { user: loggedInUser, accessToken } = await authApi.loginUser(credentials);
    setUser(loggedInUser);
    setToken(accessToken);
    return loggedInUser;
  }, []);

  const register = useCallback(async (details) => {
    const { user: newUser, accessToken } = await authApi.registerUser(details);
    setUser(newUser);
    setToken(accessToken);
    return newUser;
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, isAuthenticated: !!user, login, register, logout }),
    [user, token, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
}
