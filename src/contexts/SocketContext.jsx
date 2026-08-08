import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuthContext } from './AuthContext';

const SocketContext = createContext(null);

/**
 * The signaling socket. This connection carries ONLY:
 *  - presence ("who's online")
 *  - call/chat invitations
 *  - WebRTC handshake metadata (SDP offers/answers, ICE candidates)
 *
 * It never carries message text, audio, video, or file bytes — those go
 * peer-to-peer over the RTCPeerConnection established using this metadata.
 * See src/hooks/useWebRTC.js and src/services/signalingService.js.
 */
export function SocketProvider({ children }) {
  const { token, isAuthenticated } = useAuthContext();
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !token) return undefined;

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      auth: { token }, // verified server-side before any signaling event is accepted
      transports: ['websocket'],
      withCredentials: true,
    });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socketRef.current = socket;
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, token]);

  const value = useMemo(() => ({ socket: socketRef.current, connected }), [connected]);

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
}
