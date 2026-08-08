import { ICE_SERVERS } from '../utils/constants';

/**
 * Thin factory around the browser's native RTCPeerConnection.
 *
 * Security notes:
 *  - `bundlePolicy: 'max-bundle'` + `rtcpMuxPolicy: 'require'` reduce the
 *    number of exposed network flows.
 *  - Media (audio/video) is encrypted end-to-end via DTLS-SRTP by the
 *    browser itself — this is mandatory in the WebRTC spec, not optional,
 *    so it cannot be silently downgraded.
 *  - The data channel (text + files) is negotiated with
 *    `ordered: true` for chat, and is likewise covered by the same DTLS
 *    encryption as the rest of the peer connection.
 *  - Nothing here ever sends data to our own server — createDataChannel,
 *    getUserMedia streams, and their content stay strictly between peers.
 */
export function createPeerConnection() {
  const pc = new RTCPeerConnection({
    iceServers: ICE_SERVERS,
    bundlePolicy: 'max-bundle',
    rtcpMuxPolicy: 'require',
  });

  return pc;
}

export function attachLocalTracks(pc, mediaStream) {
  mediaStream.getTracks().forEach((track) => pc.addTrack(track, mediaStream));
}

export async function getLocalMedia({ audio = true, video = true } = {}) {
  // Browser prompts the user explicitly — permission cannot be silently granted.
  return navigator.mediaDevices.getUserMedia({ audio, video });
}

export function stopMediaStream(stream) {
  stream?.getTracks().forEach((track) => track.stop());
}

export async function createOffer(pc) {
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  return offer;
}

export async function createAnswer(pc, remoteOffer) {
  await pc.setRemoteDescription(new RTCSessionDescription(remoteOffer));
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  return answer;
}

export async function applyRemoteAnswer(pc, remoteAnswer) {
  await pc.setRemoteDescription(new RTCSessionDescription(remoteAnswer));
}

export async function applyIceCandidate(pc, candidate) {
  if (!candidate) return;
  await pc.addIceCandidate(new RTCIceCandidate(candidate));
}
