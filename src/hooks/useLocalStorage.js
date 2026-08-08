import { useState, useEffect } from 'react';

/**
 * General-purpose persisted UI-preference hook (theme, layout toggles).
 * NEVER use this for auth tokens or anything sensitive — see the security
 * note in AuthContext.jsx for why tokens stay in memory only.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage may be unavailable (private browsing, quota) — fail silently
    }
  }, [key, value]);

  return [value, setValue];
}
