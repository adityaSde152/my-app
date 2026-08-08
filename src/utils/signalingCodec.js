/**
 * Encodes/decodes an RTCSessionDescription as a plain text "connection
 * code" the two people can pass to each other through ANY channel they
 * already trust (a WhatsApp message, email, reading it out loud) — this
 * app never transports it for them. That's what makes this mode work
 * with zero backend: the exchange happens outside our app entirely.
 */
export function encodeSignal(description) {
  const json = JSON.stringify(description);
  return btoa(unescape(encodeURIComponent(json)));
}

export function decodeSignal(code) {
  const json = decodeURIComponent(escape(atob(code.trim())));
  return JSON.parse(json);
}

/**
 * We wait for ICE gathering to fully finish before turning the local
 * description into a code, so the code is self-contained (includes all
 * candidates). This avoids needing a signaling server to trickle
 * candidates one at a time.
 *
 * IMPORTANT: gathering is capped at `timeoutMs`. If it hasn't reached
 * "complete" by then (a slow/unreachable TURN server, a network that
 * blocks it, etc.), we proceed anyway with whatever candidates were
 * found so far — usually still enough to connect, since host and STUN
 * candidates almost always arrive within the first second. Without this
 * cap, an unresponsive TURN server can leave the UI stuck on "Gathering
 * connection info…" forever.
 */
export function waitForIceGatheringComplete(pc, timeoutMs = 4000) {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    function finish() {
      if (settled) return;
      settled = true;
      pc.removeEventListener('icegatheringstatechange', check);
      clearTimeout(timer);
      resolve();
    }
    function check() {
      if (pc.iceGatheringState === 'complete') finish();
    }
    pc.addEventListener('icegatheringstatechange', check);
    const timer = setTimeout(finish, timeoutMs);
  });
}
