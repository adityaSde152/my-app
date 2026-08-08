import { useCallback, useEffect, useRef, useState } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { createSignalingChannel } from '../services/signalingService';
import {
  createPeerConnection,
  createOffer,
  createAnswer,
  applyRemoteAnswer,
  applyIceCandidate,
  getLocalMedia,
  attachLocalTracks,
  stopMediaStream,
} from '../services/webrtcService';
import { CONNECTION_STATE, DATA_CHANNEL_EVENTS, FILE_CHUNK_SIZE } from '../utils/constants';
import { generateId } from '../utils/generateId';

/**
 * useWebRTC — the single hook that powers a live 1:1 session: connection
 * setup, text messages, and file transfer, all over one encrypted channel.
 *
 * Nothing produced or consumed here is ever persisted. `messages` lives in
 * React state for the lifetime of the call only; refreshing the page or
 * ending the call clears it, by design — there is no chat history to leak.
 */
export function useWebRTC(peerUserId) {
  const { socket } = useSocket();
  const [connectionState, setConnectionState] = useState(CONNECTION_STATE.IDLE);
  const [messages, setMessages] = useState([]); // ephemeral, in-memory only
  const [incomingFile, setIncomingFile] = useState(null);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const pcRef = useRef(null);
  const dataChannelRef = useRef(null);
  const signalingRef = useRef(null);
  const fileBufferRef = useRef({ chunks: [], meta: null });

  const setupDataChannel = useCallback((channel) => {
    // See the matching comment in useManualWebRTC.js — required so
    // binary chunks are always delivered as ArrayBuffer, consistently
    // across browsers.
    channel.binaryType = 'arraybuffer';
    channel.onopen = () => setConnectionState(CONNECTION_STATE.CONNECTED);
    channel.onclose = () => setConnectionState(CONNECTION_STATE.DISCONNECTED);
    channel.onmessage = (event) => {
      // Text arrives as JSON strings; file chunks arrive as raw ArrayBuffers.
      if (typeof event.data === 'string') {
        const payload = JSON.parse(event.data);
        handleDataChannelPayload(payload);
      } else {
        fileBufferRef.current.chunks.push(event.data);
      }
    };
    dataChannelRef.current = channel;
  }, []);

  function handleDataChannelPayload(payload) {
    switch (payload.type) {
      case DATA_CHANNEL_EVENTS.TEXT:
        setMessages((prev) => [
          ...prev,
          { id: generateId(), from: 'peer', text: payload.text, at: Date.now() },
        ]);
        break;
      case DATA_CHANNEL_EVENTS.FILE_META:
        fileBufferRef.current = { chunks: [], meta: payload };
        setIncomingFile({ ...payload, receiving: true });
        break;
      case DATA_CHANNEL_EVENTS.FILE_COMPLETE: {
        const blob = new Blob(fileBufferRef.current.chunks, {
          type: fileBufferRef.current.meta?.mimeType,
        });
        setIncomingFile((prev) => ({ ...prev, blob, receiving: false, url: URL.createObjectURL(blob) }));
        fileBufferRef.current = { chunks: [], meta: null };
        break;
      }
      default:
        break;
    }
  }

  const teardown = useCallback(() => {
    dataChannelRef.current?.close();
    pcRef.current?.close();
    stopMediaStream(localStream);
    pcRef.current = null;
    dataChannelRef.current = null;
    setConnectionState(CONNECTION_STATE.IDLE);
    setLocalStream(null);
    setRemoteStream(null);
  }, [localStream]);

  // Wire signaling listeners once the socket + target peer are known.
  useEffect(() => {
    if (!socket || !peerUserId) return undefined;
    const signaling = createSignalingChannel(socket);
    signalingRef.current = signaling;

    const unsubs = [
      signaling.on('webrtc:offer', async ({ fromUserId, sdp }) => {
        if (fromUserId !== peerUserId) return;
        const pc = pcRef.current ?? createPeerConnection();
        pcRef.current = pc;
        pc.ondatachannel = (e) => setupDataChannel(e.channel);
        pc.ontrack = (e) => setRemoteStream(e.streams[0]);
        pc.onicecandidate = (e) => e.candidate && signaling.sendIceCandidate(peerUserId, e.candidate);

        const answer = await createAnswer(pc, sdp);
        signaling.sendAnswer(peerUserId, answer);
        setConnectionState(CONNECTION_STATE.CONNECTING);
      }),
      signaling.on('webrtc:answer', async ({ fromUserId, sdp }) => {
        if (fromUserId !== peerUserId || !pcRef.current) return;
        await applyRemoteAnswer(pcRef.current, sdp);
      }),
      signaling.on('webrtc:ice-candidate', async ({ fromUserId, candidate }) => {
        if (fromUserId !== peerUserId || !pcRef.current) return;
        await applyIceCandidate(pcRef.current, candidate);
      }),
      signaling.on('call:ended', ({ fromUserId }) => {
        if (fromUserId === peerUserId) teardown();
      }),
    ];

    return () => unsubs.forEach((unsub) => unsub());
  }, [socket, peerUserId, setupDataChannel, teardown]);

  /** Caller side: start a connection, optionally with audio/video. */
  const startCall = useCallback(
    async ({ withAudio = false, withVideo = false } = {}) => {
      const pc = createPeerConnection();
      pcRef.current = pc;
      pc.ontrack = (e) => setRemoteStream(e.streams[0]);
      pc.onicecandidate = (e) => e.candidate && signalingRef.current?.sendIceCandidate(peerUserId, e.candidate);

      if (withAudio || withVideo) {
        const stream = await getLocalMedia({ audio: withAudio, video: withVideo });
        setLocalStream(stream);
        attachLocalTracks(pc, stream);
      }

      const channel = pc.createDataChannel('chat', { ordered: true });
      setupDataChannel(channel);

      setConnectionState(CONNECTION_STATE.CONNECTING);
      const offer = await createOffer(pc);
      signalingRef.current?.sendOffer(peerUserId, offer);
    },
    [peerUserId, setupDataChannel]
  );

  const sendMessage = useCallback((text) => {
    const channel = dataChannelRef.current;
    if (!channel || channel.readyState !== 'open') return false;
    channel.send(JSON.stringify({ type: DATA_CHANNEL_EVENTS.TEXT, text }));
    setMessages((prev) => [...prev, { id: generateId(), from: 'me', text, at: Date.now() }]);
    return true;
  }, []);

  const sendFile = useCallback(async (file) => {
    const channel = dataChannelRef.current;
    if (!channel || channel.readyState !== 'open') return false;

    channel.send(
      JSON.stringify({
        type: DATA_CHANNEL_EVENTS.FILE_META,
        name: file.name,
        size: file.size,
        mimeType: file.type,
      })
    );

    const buffer = await file.arrayBuffer();
    for (let offset = 0; offset < buffer.byteLength; offset += FILE_CHUNK_SIZE) {
      channel.send(buffer.slice(offset, offset + FILE_CHUNK_SIZE));
      // Backpressure: pause briefly if the channel's send buffer is filling up.
      // eslint-disable-next-line no-await-in-loop
      while (channel.bufferedAmount > FILE_CHUNK_SIZE * 8) {
        // eslint-disable-next-line no-await-in-loop
        await new Promise((r) => setTimeout(r, 20));
      }
    }
    channel.send(JSON.stringify({ type: DATA_CHANNEL_EVENTS.FILE_COMPLETE }));
    return true;
  }, []);

  const endCall = useCallback(() => {
    signalingRef.current?.endCall(peerUserId);
    teardown();
  }, [peerUserId, teardown]);

  useEffect(() => () => teardown(), [teardown]);

  return {
    connectionState,
    messages,
    incomingFile,
    localStream,
    remoteStream,
    startCall,
    sendMessage,
    sendFile,
    endCall,
  };
}
