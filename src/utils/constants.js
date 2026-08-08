// STUN alone only works when both peers can be reached via a "server
// reflexive" address — fine on the same Wi-Fi, but it silently fails to
// connect (no error, ICE just never reaches "connected") for a large
// share of real pairs: opposite sides of a corporate firewall, most
// mobile-data connections, symmetric NATs, etc. A TURN server is a
// relay-of-last-resort for exactly those cases — it can't read the
// traffic, it just forwards the encrypted bytes.
//
// If you've set your own TURN server in .env (VITE_TURN_URL/...), that's
// used. Otherwise this falls back to Open Relay Project's free public
// TURN servers so the app actually connects across networks out of the
// box during development. Free/shared TURN has no uptime guarantee and
// is rate-limited — replace it with your own (e.g. self-hosted coturn,
// or a paid provider like Twilio/Metered) before relying on this in
// production.
const hasCustomTurn = Boolean(import.meta.env.VITE_TURN_URL);

export const ICE_SERVERS = [
  { urls: import.meta.env.VITE_STUN_URL || 'stun:stun.l.google.com:19302' },
  ...(hasCustomTurn
    ? [
        {
          urls: import.meta.env.VITE_TURN_URL,
          username: import.meta.env.VITE_TURN_USERNAME,
          credential: import.meta.env.VITE_TURN_CREDENTIAL,
        },
      ]
    : [
        { urls: 'turn:openrelay.metered.ca:80', username: 'openrelayproject', credential: 'openrelayproject' },
        { urls: 'turn:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' },
        {
          urls: 'turn:openrelay.metered.ca:443?transport=tcp',
          username: 'openrelayproject',
          credential: 'openrelayproject',
        },
      ]),
];

// Data channel message "kinds" — a lightweight protocol for the single
// encrypted RTCDataChannel that carries text + file metadata + chunks.
export const DATA_CHANNEL_EVENTS = {
  TEXT: 'text',
  FILE_META: 'file-meta',
  FILE_CHUNK: 'file-chunk',
  FILE_COMPLETE: 'file-complete',
  TYPING: 'typing',
};

// A message rendered in the chat feed is one of these kinds. Text and
// transferred files/voice notes all live in the same `messages` array
// now, ordered by when they happened — that's what makes the feed look
// and feel like a normal chat app instead of files being a separate box.
export const MESSAGE_KIND = {
  TEXT: 'text',
  FILE: 'file',
  VOICE: 'voice',
};

export const FILE_CHUNK_SIZE = 16 * 1024; // 16KB — safe default under most SCTP limits
export const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100MB safety cap, tune as needed

export const CONNECTION_STATE = {
  IDLE: 'idle',
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  FAILED: 'failed',
};
