import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Copy, Check, MessageCircle, LogIn, PhoneOff } from 'lucide-react';
import { useManualWebRTC } from '../../hooks/useManualWebRTC';
import ChatSession from '../../components/features/Chat/ChatSession';
import ConnectionStatus from '../../components/features/Chat/ConnectionStatus';
import Button from '../../components/common/Button';
import { CONNECTION_STATE } from '../../utils/constants';

/**
 * No-backend connection mode: two people exchange a short text code
 * through any channel they already trust, and that's enough to open a
 * direct, encrypted WebRTC connection — no account, no login, no server
 * of ours involved in carrying the code or the conversation.
 */
export default function Connect() {
  const rtc = useManualWebRTC();
  const { phase, localCode, error, connectionState, startOffer, acceptOffer, completeConnection, endCall } = rtc;

  const [mode, setMode] = useState(null); // 'start' | 'join' | null
  const [pastedOffer, setPastedOffer] = useState('');
  const [pastedAnswer, setPastedAnswer] = useState('');
  const [withAudio, setWithAudio] = useState(false);
  const [withVideo, setWithVideo] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(localCode);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = localCode;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // The code is still visible/selectable in the textarea either way.
    }
  };

  const connected = connectionState === CONNECTION_STATE.CONNECTED;

  if (connected) {
    return (
      <div className="flex h-screen flex-col bg-white">
        <header className="flex items-center justify-between border-b border-gray-100 px-4 py-3 sm:px-6">
          <div>
            <h1 className="text-sm font-semibold text-gray-900">Direct connection</h1>
            <ConnectionStatus state={connectionState} />
          </div>
          <button
            onClick={() => { endCall(); setMode(null); }}
            className="flex items-center gap-1.5 rounded-full bg-brand-800 px-4 py-2 text-sm text-white hover:bg-brand-900"
          >
            <PhoneOff size={14} /> End
          </button>
        </header>
        <ChatSession {...rtc} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-gray-50 px-6 py-14">
      <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-8 shadow-soft">
        <Link to="/" className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-gray-500 hover:text-brand-600">
          <ArrowLeft size={14} /> Back
        </Link>

        <h1 className="mb-2 text-2xl font-semibold text-gray-900">Connect directly</h1>
        <p className="mb-8 text-sm text-gray-500">
          No account needed. One of you starts a connection, the other joins
          with the code — send it however you already talk (text, email,
          whatever). Once you're linked, everything stays between your two
          browsers.
        </p>

        {!mode && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              onClick={() => setMode('start')}
              className="rounded-xl border border-gray-200 p-5 text-left transition-colors hover:border-brand-400 hover:bg-brand-50/40"
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <MessageCircle size={17} />
              </div>
              <p className="font-medium text-gray-900">Start a conversation</p>
              <p className="mt-1 text-sm text-gray-500">Generate a code to send to someone.</p>
            </button>
            <button
              onClick={() => setMode('join')}
              className="rounded-xl border border-gray-200 p-5 text-left transition-colors hover:border-brand-400 hover:bg-brand-50/40"
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <LogIn size={17} />
              </div>
              <p className="font-medium text-gray-900">Join a conversation</p>
              <p className="mt-1 text-sm text-gray-500">Paste in a code someone sent you.</p>
            </button>
          </div>
        )}

        {mode === 'start' && (
          <div className="space-y-5">
            {phase === 'idle' && (
              <>
                <MediaToggles withAudio={withAudio} setWithAudio={setWithAudio} withVideo={withVideo} setWithVideo={setWithVideo} />
                <Button onClick={() => startOffer({ withAudio, withVideo })}>Generate my code</Button>
              </>
            )}

            {phase === 'creating-offer' && (
              <p className="flex items-center gap-2 text-sm text-gray-500">
                <span className="h-1.5 w-1.5 animate-pulse-live rounded-full bg-brand-500" />
                Gathering connection info…
              </p>
            )}

            {phase === 'awaiting-answer' && (
              <>
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">1. Send this code to them</p>
                  <textarea
                    readOnly
                    value={localCode}
                    className="h-28 w-full resize-none rounded-lg border border-gray-200 bg-gray-50 p-3 font-mono text-xs text-gray-600"
                  />
                  <button
                    onClick={copyCode}
                    className="mt-2 flex items-center gap-1.5 rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:border-brand-400 hover:text-brand-600"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy code'}
                  </button>
                </div>
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">2. Paste the code they send back</p>
                  <textarea
                    value={pastedAnswer}
                    onChange={(e) => setPastedAnswer(e.target.value)}
                    placeholder="Paste their response code here…"
                    className="h-28 w-full resize-none rounded-lg border border-gray-200 bg-white p-3 font-mono text-xs text-gray-900 placeholder:text-gray-400 focus:border-brand-400 focus:outline-none"
                  />
                  <Button
                    className="mt-2"
                    disabled={!pastedAnswer.trim()}
                    onClick={() => completeConnection(pastedAnswer.trim())}
                  >
                    Connect
                  </Button>
                </div>
              </>
            )}
          </div>
        )}

        {mode === 'join' && (
          <div className="space-y-5">
            {phase === 'idle' && (
              <>
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Paste the code they sent you</p>
                  <textarea
                    value={pastedOffer}
                    onChange={(e) => setPastedOffer(e.target.value)}
                    placeholder="Paste their code here…"
                    className="h-28 w-full resize-none rounded-lg border border-gray-200 bg-white p-3 font-mono text-xs text-gray-900 placeholder:text-gray-400 focus:border-brand-400 focus:outline-none"
                  />
                </div>
                <MediaToggles withAudio={withAudio} setWithAudio={setWithAudio} withVideo={withVideo} setWithVideo={setWithVideo} />
                <Button
                  disabled={!pastedOffer.trim()}
                  onClick={() => acceptOffer(pastedOffer.trim(), { withAudio, withVideo })}
                >
                  Generate my response
                </Button>
              </>
            )}

            {phase === 'joining' && (
              <p className="flex items-center gap-2 text-sm text-gray-500">
                <span className="h-1.5 w-1.5 animate-pulse-live rounded-full bg-brand-500" />
                Preparing response…
              </p>
            )}

            {phase === 'share-answer' && (
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Send this code back to them</p>
                <textarea
                  readOnly
                  value={localCode}
                  className="h-28 w-full resize-none rounded-lg border border-gray-200 bg-gray-50 p-3 font-mono text-xs text-gray-600"
                />
                <button
                  onClick={copyCode}
                  className="mt-2 flex items-center gap-1.5 rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:border-brand-400 hover:text-brand-600"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy code'}
                </button>
                <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                  <span className="h-1.5 w-1.5 animate-pulse-live rounded-full bg-brand-500" />
                  Waiting for them to finish connecting on their end…
                </p>
              </div>
            )}
          </div>
        )}

        {error && <p className="mt-4 text-sm text-brand-700">{error}</p>}

        {mode && phase !== 'idle' && connectionState !== CONNECTION_STATE.CONNECTED && (
          <button
            onClick={() => { endCall(); setMode(null); setPastedOffer(''); setPastedAnswer(''); }}
            className="mt-6 text-xs text-gray-400 hover:text-gray-600"
          >
            Cancel and start over
          </button>
        )}
      </div>
    </div>
  );
}

function MediaToggles({ withAudio, setWithAudio, withVideo, setWithVideo }) {
  return (
    <div className="flex gap-4">
      <label className="flex items-center gap-2 text-sm text-gray-600">
        <input type="checkbox" checked={withAudio} onChange={(e) => setWithAudio(e.target.checked)} className="accent-brand-500" />
        Include audio call
      </label>
      <label className="flex items-center gap-2 text-sm text-gray-600">
        <input type="checkbox" checked={withVideo} onChange={(e) => setWithVideo(e.target.checked)} className="accent-brand-500" />
        Include video call
      </label>
    </div>
  );
}
