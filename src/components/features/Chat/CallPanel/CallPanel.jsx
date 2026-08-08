import { useEffect, useRef } from 'react';
import { Phone, Video, PhoneOff } from 'lucide-react';

export default function CallPanel({ localStream, remoteStream, onStartAudio, onStartVideo, onEnd, active }) {
  const localRef = useRef(null);
  const remoteRef = useRef(null);

  useEffect(() => {
    if (localRef.current) localRef.current.srcObject = localStream || null;
  }, [localStream]);

  useEffect(() => {
    if (remoteRef.current) remoteRef.current.srcObject = remoteStream || null;
  }, [remoteStream]);

  return (
    <div className="border-b border-gray-100 bg-white px-4 py-3 sm:px-6">
      {(localStream || remoteStream) && (
        <div className="mb-3 grid grid-cols-2 gap-3">
          <video
            ref={remoteRef}
            autoPlay
            playsInline
            className="aspect-video w-full rounded-xl bg-gray-900 object-cover"
          />
          <video
            ref={localRef}
            autoPlay
            playsInline
            muted
            className="aspect-video w-full rounded-xl bg-gray-900 object-cover opacity-90"
          />
        </div>
      )}

      <div className="flex gap-2">
        {!active ? (
          <>
            <button
              onClick={() => onStartAudio()}
              className="flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:border-brand-400 hover:text-brand-600"
            >
              <Phone size={15} /> Audio call
            </button>
            <button
              onClick={() => onStartVideo()}
              className="flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:border-brand-400 hover:text-brand-600"
            >
              <Video size={15} /> Video call
            </button>
          </>
        ) : (
          <button
            onClick={onEnd}
            className="flex items-center gap-2 rounded-full bg-brand-800 px-4 py-2 text-sm text-white hover:bg-brand-900"
          >
            <PhoneOff size={15} /> End
          </button>
        )}
      </div>
    </div>
  );
}
