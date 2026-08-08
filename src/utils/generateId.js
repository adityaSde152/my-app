/**
 * `crypto.randomUUID()` is only available in a "secure context" — pages
 * served over HTTPS, or from `localhost` specifically. Opening the app
 * from a LAN IP like http://192.168.x.x:5173 (useful for testing on a
 * phone on the same Wi-Fi) is NOT a secure context, so that function is
 * simply missing there — not broken, just absent by browser design.
 *
 * This gives every message a unique id either way: use the real UUID API
 * when it exists, otherwise build an equally-good-enough random id from
 * Math.random(). We only use this id as a React `key` / local reference,
 * never as anything security-sensitive, so the fallback is perfectly safe.
 */
export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
