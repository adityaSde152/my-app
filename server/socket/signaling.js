/**
 * This file IS the live-chat feature at the transport level, so — unlike
 * the REST auth controllers — it's written fully functional rather than
 * commented out. It just won't run until `socketAuthMiddleware` (in
 * middleware/auth.js) is enabled, since every connection is authenticated
 * before any handler here runs.
 *
 * Everything below only ever sees: user IDs, SDP blobs, and ICE candidates.
 * There is no `message` event, no `save`, no database write in this file —
 * that's deliberate, not an oversight. Chat text, audio/video streams, and
 * file bytes travel exclusively over the RTCPeerConnection the two clients
 * establish using this metadata; this server is out of that loop entirely.
 */

const onlineUsers = new Map(); // userId -> socket.id

export function registerSignalingHandlers(io, socket) {
  const { userId } = socket; // set by socketAuthMiddleware

  onlineUsers.set(userId, socket.id);
  broadcastPresence(io);

  socket.on('call:invite', ({ toUserId }) => {
    relay(io, toUserId, 'call:incoming', { fromUserId: userId });
  });

  socket.on('call:accept', ({ toUserId }) => {
    relay(io, toUserId, 'call:accepted', { fromUserId: userId });
  });

  socket.on('call:decline', ({ toUserId }) => {
    relay(io, toUserId, 'call:declined', { fromUserId: userId });
  });

  socket.on('webrtc:offer', ({ toUserId, sdp }) => {
    relay(io, toUserId, 'webrtc:offer', { fromUserId: userId, sdp });
  });

  socket.on('webrtc:answer', ({ toUserId, sdp }) => {
    relay(io, toUserId, 'webrtc:answer', { fromUserId: userId, sdp });
  });

  socket.on('webrtc:ice-candidate', ({ toUserId, candidate }) => {
    relay(io, toUserId, 'webrtc:ice-candidate', { fromUserId: userId, candidate });
  });

  socket.on('call:end', ({ toUserId }) => {
    relay(io, toUserId, 'call:ended', { fromUserId: userId });
  });

  socket.on('disconnect', () => {
    onlineUsers.delete(userId);
    broadcastPresence(io);
  });
}

function relay(io, toUserId, event, payload) {
  const targetSocketId = onlineUsers.get(toUserId);
  if (targetSocketId) io.to(targetSocketId).emit(event, payload);
}

function broadcastPresence(io) {
  io.emit('presence:update', { onlineUserIds: [...onlineUsers.keys()] });
}
