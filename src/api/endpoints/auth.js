import apiClient from '../client';

/**
 * Auth endpoint definitions.
 *
 * These are written and ready, but left as thin wrappers you can enable
 * once the Node/Express backend (see /server) is actually running and
 * pointed at a live MongoDB instance — per your request, nothing here
 * calls a live backend yet. Uncomment the axios calls when you're ready
 * to wire it up; the commented block shows exactly what each should do.
 */

export async function registerUser(_payload) {
  // Expected payload: { name, email, password }
  // return apiClient.post('/api/auth/register', payload).then((res) => res.data);
  throw new Error('registerUser: backend not connected yet — see /server/routes/authRoutes.js');
}

export async function loginUser(_payload) {
  // Expected payload: { email, password }
  // return apiClient.post('/api/auth/login', payload).then((res) => res.data);
  throw new Error('loginUser: backend not connected yet — see /server/routes/authRoutes.js');
}

export async function logoutUser() {
  // return apiClient.post('/api/auth/logout').then((res) => res.data);
  throw new Error('logoutUser: backend not connected yet');
}

export async function fetchCurrentUser() {
  // return apiClient.get('/api/auth/me').then((res) => res.data);
  throw new Error('fetchCurrentUser: backend not connected yet');
}

export async function refreshAccessToken() {
  // return apiClient.post('/api/auth/refresh').then((res) => res.data);
  throw new Error('refreshAccessToken: backend not connected yet');
}
