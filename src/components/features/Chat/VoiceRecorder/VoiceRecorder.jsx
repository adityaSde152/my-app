import { useRef, useState } from 'react';
import { Mic, Square, X } from 'lucide-react';
import { MESSAGE_KIND } from '../../../../utils/constants';

/**
 * Records a short voice note using the browser's built-in MediaRecorder
 * API, then hands the resulting audio Blob to `onSend` (which passes it
 * through the same `sendFile` pipe as regular attachments, tagged as a
 * voice note via MESSAGE_KIND.VOICE so it renders with a play button
 * instead of a download link).
 *
 * Requires a secure context (HTTPS or localhost) for microphone access —
 * same constraint as any getUserMedia call.
 */
export default function VoiceRecorder({ onSend, disabled }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState('');

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const timerRef = useRef(null);

  const startRecording = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorder.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      recorder.start();

      mediaRecorderRef.current = recorder;
      setRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch (err) {
      setError('Microphone access was denied or is unavailable.');
    }
  };

  const cleanup = () => {
    clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setRecording(false);
    setSeconds(0);
  };

  const stopAndSend = () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
      const file = new File([blob], `voice-note-${Date.now()}.webm`, { type: blob.type });
      onSend(file, MESSAGE_KIND.VOICE);
      cleanup();
    };
    recorder.stop();
  };

  const cancelRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = null;
      recorder.stop();
    }
    cleanup();
  };

  if (recording) {
    return (
      <div className="flex items-center gap-2 rounded-full bg-brand-50 px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-brand-500 animate-pulse-live" />
        <span className="font-mono text-xs text-brand-700">
          {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
        </span>
        <button
          type="button"
          onClick={cancelRecording}
          className="rounded-full p-1.5 text-gray-500 hover:bg-white"
          aria-label="Cancel recording"
        >
          <X size={16} />
        </button>
        <button
          type="button"
          onClick={stopAndSend}
          className="rounded-full bg-brand-500 p-1.5 text-white hover:bg-brand-600"
          aria-label="Send voice note"
        >
          <Square size={14} fill="currentColor" />
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={startRecording}
        disabled={disabled}
        className="rounded-full p-2.5 text-gray-500 transition-colors hover:bg-brand-50 hover:text-brand-600 disabled:opacity-40"
        aria-label="Record voice message"
      >
        <Mic size={19} />
      </button>
      {error && (
        <p className="absolute bottom-full left-1/2 mb-1 w-40 -translate-x-1/2 rounded-md bg-gray-900 px-2 py-1 text-center text-[11px] text-white">
          {error}
        </p>
      )}
    </div>
  );
}
