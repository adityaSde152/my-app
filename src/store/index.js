import { create } from 'zustand';

/**
 * Lightweight global UI/presence store (Zustand) — separate from
 * AuthContext (identity) and SocketContext (transport). Use this for
 * cross-page UI state like "who's currently online" or active-call flags.
 * Deliberately excludes chat message content — that stays local to
 * useWebRTC's ephemeral state, never promoted to a global/persisted store.
 */
export const useAppStore = create((set) => ({
  onlineUsers: [],
  activeCallPeerId: null,
  setOnlineUsers: (users) => set({ onlineUsers: users }),
  setActiveCallPeerId: (id) => set({ activeCallPeerId: id }),
}));
