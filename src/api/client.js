import axios from 'axios';

// Central Axios instance. Only used for AUTH/PROFILE endpoints —
// never for chat content, since chat never touches the backend.
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true, // allows httpOnly refresh-token cookie to be sent
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

export default apiClient;
