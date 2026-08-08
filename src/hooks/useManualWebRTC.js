import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createPeerConnection,
  createOffer,
  createAnswer,
  applyRemoteAnswer,
  getLocalMedia,
  attachLocalTracks,
  stopMediaStream,
} from '../services/webrtcService';
import { encodeSignal, decodeSignal, waitForIceGatheringComplete } from '../utils/signalingCodec';
import { CONNECTION_STATE, DATA_CHANNEL_EVENTS, MESSAGE_KIND, FILE_CHUNK_SIZE } from '../utils/constants';
import { generateId } from '../utils/generateId';

/**
 * Same guarantees as useWebRTC (nothing here is ever persisted — messages
 * live in memory for the session only), but the handshake is done by
 * hand instead of over a signaling socket. No login, no server, no
 * account needed. See src/utils/signalingCodec.js for how the exchange
 * works.
 *
 * `phase` walks through:
 *   idle -> creating-offer -> awaiting-answer -> [connected]
 *   idle -> joining -> share-answer -> [connected]
 */
export function useManualWebRTC() {
  const [phase, setPhase] = useState('idle');
  const [localCode, setLocalCode] = useState('');
  const [error, setError] = useState('');
  const [connectionState, setConnectionState] = useState(CONNECTION_STATE.IDLE);
  const [messages, setMessages] = useState([]); // ephemeral, in-memory only — text, files, and voice notes together
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const pcRef = useRef(null);
  const dataChannelRef = useRef(null);
  const fileBufferRef = useRef({ chunks: [], meta: null });
  const stallTimerRef = useRef(null);

  const attachFailureHandlers = useCallback((pc) => {
    pc.oniceconnectionstatechange = () => {
      if (['failed', 'disconnected', 'closed'].includes(pc.iceConnectionState)) {
        setConnectionState(CONNECTION_STATE.FAILED);
        setError(
          'Could not establish a direct connection. This usually means one of your networks (corporate Wi-Fi, some mobile data, strict routers) is blocking peer-to-peer traffic. Try a different network, or double-check the code was copied in full.'
        );
      }
    };
  }, []);

  const startStallWatch = useCallback((pc) => {
    clearTimeout(stallTimerRef.current);
    stallTimerRef.current = setTimeout(() => {
      if (pc.iceConnectionState !== 'connected' && pc.iceConnectionState !== 'completed') {
        setError(
          (prev) =>
            prev ||
            "Still trying to connect — if this continues, one of your networks may be blocking the connection."
        );
      }
    }, 15000);
  }, []);

  const setupDataChannel = useCallback((channel) => {
    // IMPORTANT FIX: without this, some browsers deliver incoming binary
    // data as a `Blob` instead of an `ArrayBuffer` (the spec's default
    // for `binaryType` is inconsistent across implementations). File and
    // voice-note transfer relies on ArrayBuffer chunks, so this must be
    // set explicitly on BOTH sides of the connection — otherwise transfers
    // fail or silently produce corrupted files depending on the browser.
    channel.binaryType = 'arraybuffer';

    channel.onopen = () => {
      clearTimeout(stallTimerRef.current);
      setError('');
      setConnectionState(CONNECTION_STATE.CONNECTED);
    };
    channel.onclose = () => setConnectionState(CONNECTION_STATE.DISCONNECTED);
    channel.onmessage = (event) => {
      if (typeof event.data === 'string') {
        handlePayload(JSON.parse(event.data));
      } else {
        fileBufferRef.current.chunks.push(event.data);
      }
    };
    dataChannelRef.current = channel;
  }, []);

  function handlePayload(payload) {
    switch (payload.type) {
      case DATA_CHANNEL_EVENTS.TEXT:
        setMessages((prev) => [
          ...prev,
          { id: generateId(), kind: MESSAGE_KIND.TEXT, from: 'peer', text: payload.text, at: Date.now() },
        ]);
        break;

      case DATA_CHANNEL_EVENTS.FILE_META:
        fileBufferRef.current = { chunks: [], meta: payload };
        setMessages((prev) => [
          ...prev,
          {
            id: payload.transferId,
            kind: payload.kind === MESSAGE_KIND.VOICE ? MESSAGE_KIND.VOICE : MESSAGE_KIND.FILE,
            from: 'peer',
            name: payload.name,
            size: payload.size,
            mimeType: payload.mimeType,
            at: Date.now(),
            receiving: true,
          },
        ]);
        break;

      case DATA_CHANNEL_EVENTS.FILE_COMPLETE: {
        const { meta, chunks } = fileBufferRef.current;
        const blob = new Blob(chunks, { type: meta?.mimeType });
        const url = URL.createObjectURL(blob);
        setMessages((prev) =>
          prev.map((m) => (m.id === meta.transferId ? { ...m, receiving: false, url, blob } : m))
        );
        fileBufferRef.current = { chunks: [], meta: null };
        break;
      }

      default:
        break;
    }
  }

  const startOffer = useCallback(
    async ({ withAudio = false, withVideo = false } = {}) => {
      setError('');
      setPhase('creating-offer');
      try {
        const pc = createPeerConnection();
        pcRef.current = pc;
        pc.ontrack = (e) => setRemoteStream(e.streams[0]);
        attachFailureHandlers(pc);

        if (withAudio || withVideo) {
          const stream = await getLocalMedia({ audio: withAudio, video: withVideo });
          setLocalStream(stream);
          attachLocalTracks(pc, stream);
        }

        setupDataChannel(pc.createDataChannel('chat', { ordered: true }));

        await createOffer(pc);
        await waitForIceGatheringComplete(pc);

        setLocalCode(encodeSignal(pc.localDescription));
        setPhase('awaiting-answer');
        setConnectionState(CONNECTION_STATE.CONNECTING);
      } catch (err) {
        setError(err.message || 'Could not start a connection.');
        setPhase('idle');
      }
    },
    [setupDataChannel, attachFailureHandlers]
  );

  const acceptOffer = useCallback(
    async (offerCode, { withAudio = false, withVideo = false } = {}) => {
      setError('');
      setPhase('joining');
      try {
        const offerDesc = decodeSignal(offerCode);
        const pc = createPeerConnection();
        pcRef.current = pc;
        pc.ontrack = (e) => setRemoteStream(e.streams[0]);
        pc.ondatachannel = (e) => setupDataChannel(e.channel);
        attachFailureHandlers(pc);

        if (withAudio || withVideo) {
          const stream = await getLocalMedia({ audio: withAudio, video: withVideo });
          setLocalStream(stream);
          attachLocalTracks(pc, stream);
        }

        await createAnswer(pc, offerDesc);
        await waitForIceGatheringComplete(pc);
        startStallWatch(pc);

        setLocalCode(encodeSignal(pc.localDescription));
        setPhase('share-answer');
        setConnectionState(CONNECTION_STATE.CONNECTING);
      } catch (err) {
        setError('That code looks invalid or incomplete. Ask them to resend it.');
        setPhase('idle');
      }
    },
    [setupDataChannel, attachFailureHandlers, startStallWatch]
  );

  const completeConnection = useCallback(
    async (answerCode) => {
      setError('');
      try {
        const answerDesc = decodeSignal(answerCode);
        await applyRemoteAnswer(pcRef.current, answerDesc);
        startStallWatch(pcRef.current);
      } catch (err) {
        setError('That code looks invalid or incomplete. Ask them to resend it.');
      }
    },
    [startStallWatch]
  );

  const sendMessage = useCallback((text) => {
    const channel = dataChannelRef.current;
    if (!channel || channel.readyState !== 'open') return false;
    channel.send(JSON.stringify({ type: DATA_CHANNEL_EVENTS.TEXT, text }));
    setMessages((prev) => [
      ...prev,
      { id: generateId(), kind: MESSAGE_KIND.TEXT, from: 'me', text, at: Date.now() },
    ]);
    return true;
  }, []);

  /**
   * Sends any File/Blob over the data channel — used for both regular
   * attachments and recorded voice notes (`kind` distinguishes them so
   * the UI can render a play button instead of a generic download icon).
   */
  const sendFile = useCallback(async (file, kind = MESSAGE_KIND.FILE) => {
    const channel = dataChannelRef.current;
    if (!channel || channel.readyState !== 'open') {
      setError('Not connected — the file could not be sent.');
      return false;
    }

    const transferId = generateId();
    const name = file.name || `voice-note-${Date.now()}.webm`;

    setMessages((prev) => [
      ...prev,
      {
        id: transferId,
        kind,
        from: 'me',
        name,
        size: file.size,
        mimeType: file.type,
        url: URL.createObjectURL(file),
        at: Date.now(),
        receiving: false,
      },
    ]);

    channel.send(
      JSON.stringify({
        type: DATA_CHANNEL_EVENTS.FILE_META,
        transferId,
        name,
        size: file.size,
        mimeType: file.type,
        kind,
      })
    );

    const buffer = await file.arrayBuffer();
    for (let offset = 0; offset < buffer.byteLength; offset += FILE_CHUNK_SIZE) {
      channel.send(buffer.slice(offset, offset + FILE_CHUNK_SIZE));
      // eslint-disable-next-line no-await-in-loop
      while (channel.bufferedAmount > FILE_CHUNK_SIZE * 8) {
        // eslint-disable-next-line no-await-in-loop
        await new Promise((r) => setTimeout(r, 20));
      }
    }
    channel.send(JSON.stringify({ type: DATA_CHANNEL_EVENTS.FILE_COMPLETE, transferId }));
    return true;
  }, []);

  const reset = useCallback(() => {
    clearTimeout(stallTimerRef.current);
    dataChannelRef.current?.close();
    pcRef.current?.close();
    stopMediaStream(localStream);
    pcRef.current = null;
    dataChannelRef.current = null;
    setPhase('idle');
    setLocalCode('');
    setError('');
    setMessages([]);
    setLocalStream(null);
    setRemoteStream(null);
    setConnectionState(CONNECTION_STATE.IDLE);
  }, [localStream]);

  useEffect(() => () => reset(), []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    phase,
    localCode,
    error,
    connectionState,
    messages,
    localStream,
    remoteStream,
    startOffer,
    acceptOffer,
    completeConnection,
    sendMessage,
    sendFile,
    endCall: reset,
  };
}
