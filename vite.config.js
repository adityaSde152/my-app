import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite config — dev server runs over HTTPS in production; for local dev,
// getUserMedia (camera/mic) and WebRTC generally require a secure context,
// so `localhost` is treated as secure by browsers automatically.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy only the *signaling* socket + auth endpoints to the backend.
    // No chat content ever passes through here — that goes peer-to-peer.
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:5000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: process.env.VITE_API_URL || 'http://localhost:5000',
        ws: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false, // avoid leaking source structure in production builds
  },
});
