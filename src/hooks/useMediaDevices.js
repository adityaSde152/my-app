import { useEffect, useState } from 'react';

/**
 * Lists available camera/mic devices AFTER permission has been granted
 * (labels are blank pre-permission by browser design, which is itself a
 * privacy protection — device names can fingerprint a user).
 */
export function useMediaDevices() {
  const [devices, setDevices] = useState({ cameras: [], microphones: [] });

  useEffect(() => {
    async function loadDevices() {
      const all = await navigator.mediaDevices.enumerateDevices();
      setDevices({
        cameras: all.filter((d) => d.kind === 'videoinput'),
        microphones: all.filter((d) => d.kind === 'audioinput'),
      });
    }
    navigator.mediaDevices?.addEventListener('devicechange', loadDevices);
    loadDevices();
    return () => navigator.mediaDevices?.removeEventListener('devicechange', loadDevices);
  }, []);

  return devices;
}
