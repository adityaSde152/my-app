# Wire — live, peer-to-peer chat

Text, audio, video, and document sharing between two people, with **no
server-side storage of any conversation content, ever**. Registration
exists only to give people an identity to find and verify each other —
not to create a record of what they say.

## How it actually works

```
Browser A  ──── signaling (Socket.IO) ────  Node.js server  ──── signaling ────  Browser B
    │                (SDP + ICE only)         (+ MongoDB: accounts only)                │
    │                                                                                    │
    └──────────────── RTCPeerConnection: text, audio, video, files (E2E encrypted) ──────┘
```

1. **Registration/login** (Node + Express + MongoDB) creates a user account.
   This is the *only* thing the database stores.
2. When User A wants to talk to User B, the Node server's **signaling
   layer** (`server/socket/signaling.js`) introduces them: it relays SDP
   offers/answers and ICE candidates back and forth over Socket.IO. It
   never sees message text, audio, video, or file bytes — it can't,
   because that data doesn't get created until the two browsers finish
   this handshake and open a direct `RTCPeerConnection`.
3. Once connected, **everything** — chat text, the audio/video streams,
   and any files sent — flows over that single peer-to-peer connection.
   WebRTC mandates DTLS-SRTP encryption on this channel; it isn't optional
   and can't be silently downgraded.
4. Close the tab or end the call, and the conversation is gone. There's
   nothing to delete because nothing was ever written down.

## Current state of this scaffold

- **Frontend**: fully wired — auth screens, WebRTC hook, signaling
  client, chat UI with text/audio/video/file support. Will run and
  render today (`npm run dev`), but auth calls will throw a clear
  "backend not connected yet" error until you finish step 2 below.
- **Backend**: fully *written*, but intentionally left commented/inert
  wherever it would touch a database or verify a real token, per your
  request. `server/socket/signaling.js` is the one exception — it's live
  code (not commented) since it's the actual live-chat mechanism, but it
  can't run until auth is enabled, because every socket is authenticated
  before any handler executes.

## To bring the backend online

1. `cd server && cp .env.example .env` and fill in a MongoDB URI + two
   JWT secrets (see the comment in `.env.example` for how to generate them).
2. In `server/models/User.js`, uncomment the `mongoose.model(...)` export line.
3. In `server/config/db.js`, uncomment the `mongoose.connect(...)` block.
4. In `server/controllers/authController.js`, uncomment each handler body.
5. In `server/middleware/auth.js`, uncomment `requireAuth` and
   `socketAuthMiddleware`.
6. In `src/api/endpoints/auth.js`, uncomment the corresponding `apiClient`
   calls and remove the `throw new Error(...)` placeholders.
7. In `src/contexts/AuthContext.jsx`, uncomment the silent-refresh block
   in the `useEffect`.

Run backend: `cd server && npm install && npm run dev`
Run frontend: `npm install && npm run dev`

## Security choices worth knowing about

- **Access tokens live in memory only** (React state), never in
  `localStorage` — a single XSS bug can't exfiltrate a session that isn't
  sitting in readable storage.
- **Refresh tokens are httpOnly, Secure, SameSite=strict cookies** — never
  reachable by JavaScript at all, on either side of an XSS bug.
- **Passwords are hashed with bcrypt** (cost 12), never stored or logged
  in plain text.
- **WebRTC media/data channels are encrypted end-to-end by the browser
  itself** (DTLS-SRTP) — the app doesn't implement its own crypto for
  this, which is deliberate: rolling your own encryption is a common way
  to make things *less* secure, not more.
- **Rate limiting** on auth endpoints (`server/middleware/security.js`) to
  slow brute-force attempts.
- **CSP header** set in `index.html`; **Helmet** sets standard hardening
  headers on the API.
- **STUN/TURN**: STUN just helps peers find their public address; a TURN
  server is a relay-of-last-resort for the minority of users behind
  strict NATs. TURN relays encrypted bytes — it can decrypt nothing.

## Folder structure

The structure you specified is intact — see the tree in the project
root. A few notes on what lives where:

- `src/services/webrtcService.js` + `src/services/signalingService.js` —
  the two building blocks of live communication, kept separate from the
  React layer so they're testable and swappable on their own.
- `src/hooks/useWebRTC.js` — the one hook that owns a call's entire
  lifecycle: connecting, messages, and file transfer. Its `messages`
  state is intentionally never written to `store/` or any persistence
  layer — that would quietly reintroduce the storage this app promises
  not to have.
- `server/models/User.js` is the *only* Mongoose model in the project,
  on purpose.

## Scaling this later

- The signaling server is currently in-memory (`Map` of online users in
  `signaling.js`) — fine for one instance. To run multiple Node
  instances behind a load balancer, swap that for the
  [Socket.IO Redis adapter](https://socket.io/docs/v4/redis-adapter/) so
  presence/relay events reach a user connected to a different instance.
- Add a real TURN deployment (e.g. self-hosted `coturn`) before
  launching broadly — public STUN alone won't connect every pair of users.
- If you later want optional message history (opt-in, not default), keep
  it as a clearly separate, explicitly-consented feature rather than
  folding it into the default path — the current architecture treats
  "no storage" as the product's core promise, not an implementation detail.
