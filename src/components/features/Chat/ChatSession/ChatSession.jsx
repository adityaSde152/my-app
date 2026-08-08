import { useEffect, useRef, useState } from 'react';
import { Send, MessageCircle } from 'lucide-react';
import MessageBubble from '../MessageBubble';
import FileTransfer from '../FileTransfer';
import VoiceRecorder from '../VoiceRecorder';
import CallPanel from '../CallPanel';
import { CONNECTION_STATE, MESSAGE_KIND } from '../../../../utils/constants';

/**
 * Pure "we're connected, here's the conversation" UI. Knows nothing about
 * HOW the connection was established — just renders whatever useWebRTC /
 * useManualWebRTC hands it.
 */
export default function ChatSession({
  connectionState,
  messages,
  localStream,
  remoteStream,
  sendMessage,
  sendFile,
  startAudioCall,
  startVideoCall,
  endCall,
}) {
  const [draft, setDraft] = useState('');
  const scrollRef = useRef(null);
  const connected = connectionState === CONNECTION_STATE.CONNECTED;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendMessage(draft.trim());
    setDraft('');
  };

  return (
    <div className="flex flex-1 flex-col bg-gray-50">
      {(startAudioCall || startVideoCall) && (
        <CallPanel
          localStream={localStream}
          remoteStream={remoteStream}
          active={connected && (localStream || remoteStream)}
          onStartAudio={startAudioCall}
          onStartVideo={startVideoCall}
          onEnd={endCall}
        />
      )}

      <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto px-4 py-5 sm:px-8">
        {messages.length === 0 && (
          <div className="mt-16 flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50">
              <MessageCircle size={22} className="text-brand-500" />
            </div>
            <p className="text-sm text-gray-500">
              Nothing here yet — and nothing here stays. Say hello.
            </p>
          </div>
        )}
        {messages.map((m) => (
          <MessageBubble key={m.id} {...m} />
        ))}
      </div>

      <form
        onSubmit={handleSend}
        className="flex items-center gap-1.5 border-t border-gray-100 bg-white px-3 py-3 sm:px-6"
      >
        <FileTransfer onSendFile={(file) => sendFile(file, MESSAGE_KIND.FILE)} disabled={!connected} />
        <VoiceRecorder onSend={sendFile} disabled={!connected} />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={!connected}
          placeholder={connected ? 'Message…' : 'Connect to start chatting'}
          className="flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm
            text-gray-900 placeholder:text-gray-400 focus:border-brand-400 focus:bg-white focus:outline-none
            disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!connected || !draft.trim()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-500
            text-white transition-colors hover:bg-brand-600 disabled:opacity-40"
          aria-label="Send message"
        >
          <Send size={17} />
        </button>
      </form>
    </div>
  );
}
