import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { Server } from 'socket.io';

import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import { generalRateLimiter } from './middleware/security.js';
import { socketAuthMiddleware } from './middleware/auth.js';
import { registerSignalingHandlers } from './socket/signaling.js';

const app = express();
const server = http.createServer(app);

// ---- Security-hardening middleware (active) --------------------------
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true, // required so the httpOnly refresh cookie is sent/received
  })
);
app.use(express.json({ limit: '10kb' })); // small limit: this API only ever handles auth payloads
app.use(cookieParser());
app.use(generalRateLimiter);

// ---- Routes ------------------------------------------------------------
app.use('/api/auth', authRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// ---- Socket.IO (signaling only — see server/socket/signaling.js) -------
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  },
});

io.use(socketAuthMiddleware); // rejects unauthenticated sockets before any handler runs
io.on('connection', (socket) => registerSignalingHandlers(io, socket));

// ---- Startup -------------------------------------------------------------
const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB(); // currently a no-op stub — see server/config/db.js
  server.listen(PORT, () => {
    console.log(`Signaling server listening on :${PORT}`);
    console.log('Note: DB + JWT auth are scaffolded but inert until configured.');
  });
}

start();
