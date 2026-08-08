import apiClient from './client';

/**
 * Attaches the short-lived access token (kept in memory, NOT localStorage,
 * to reduce XSS token-theft risk) to every outgoing request, and handles
 * silent refresh + logout-on-expiry.
 *
 * Call `registerInterceptors(getToken, onUnauthorized)` once from AuthContext.
 */
export function registerInterceptors(getToken, onUnauthorized) {
  const requestId = apiClient.interceptors.request.use((config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  const responseId = apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error?.response?.status === 401) {
        onUnauthorized();
      }
      return Promise.reject(error);
    }
  );

  return () => {
    apiClient.interceptors.request.eject(requestId);
    apiClient.interceptors.response.eject(responseId);
  };
}
