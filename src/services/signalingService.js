/**
 * Signaling protocol (all events travel over the authenticated Socket.IO
 * connection from SocketContext). Payloads here are ONLY connection
 * metadata — never message content.
 *
 * Events emitted by the client:
 *   'call:invite'      { toUserId }
 *   'call:accept'      { toUserId }
 *   'call:decline'     { toUserId }
 *   'webrtc:offer'      { toUserId, sdp }
 *   'webrtc:answer'     { toUserId, sdp }
 *   'webrtc:ice-candidate' { toUserId, candidate }
 *   'call:end'          { toUserId }
 *
 * Events received from the server (just relayed from the other peer,
 * the server does not interpret or store them):
 *   'call:incoming', 'call:accepted', 'call:declined',
 *   'webrtc:offer', 'webrtc:answer', 'webrtc:ice-candidate', 'call:ended'
 */

export function createSignalingChannel(socket) {
  if (!socket) throw new Error('createSignalingChannel requires an active socket');

  return {
    inviteToCall(toUserId) {
      socket.emit('call:invite', { toUserId });
    },
    acceptCall(toUserId) {
      socket.emit('call:accept', { toUserId });
    },
    declineCall(toUserId) {
      socket.emit('call:decline', { toUserId });
    },
    sendOffer(toUserId, sdp) {
      socket.emit('webrtc:offer', { toUserId, sdp });
    },
    sendAnswer(toUserId, sdp) {
      socket.emit('webrtc:answer', { toUserId, sdp });
    },
    sendIceCandidate(toUserId, candidate) {
      socket.emit('webrtc:ice-candidate', { toUserId, candidate });
    },
    endCall(toUserId) {
      socket.emit('call:end', { toUserId });
    },
    on(event, handler) {
      socket.on(event, handler);
      return () => socket.off(event, handler);
    },
  };
}
