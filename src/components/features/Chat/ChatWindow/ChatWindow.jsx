import ChatSession from '../ChatSession';
import ConnectionStatus from '../ConnectionStatus';
import Avatar from '../../../common/Avatar';
import Button from '../../../common/Button';
import { useWebRTC } from '../../../../hooks/useWebRTC';
import { CONNECTION_STATE } from '../../../../utils/constants';

/**
 * Account-based connection mode (requires the signaling socket + backend
 * to resolve who "peerUserId" is). See src/pages/Connect for the current
 * no-backend alternative that's live today.
 */
export default function ChatWindow({ peerUserId, peerName }) {
  const webrtc = useWebRTC(peerUserId);
  const { connectionState, startCall, endCall } = webrtc;

  return (
    <div className="flex h-screen flex-col bg-white">
      <header className="flex items-center justify-between border-b border-gray-100 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Avatar name={peerName} online={connectionState === CONNECTION_STATE.CONNECTED} />
          <div>
            <h1 className="text-sm font-semibold text-gray-900">{peerName}</h1>
            <ConnectionStatus state={connectionState} />
          </div>
        </div>
        {connectionState === CONNECTION_STATE.IDLE && (
          <Button onClick={() => startCall({})}>Connect</Button>
        )}
      </header>

      <ChatSession
        {...webrtc}
        startAudioCall={() => startCall({ withAudio: true })}
        startVideoCall={() => startCall({ withAudio: true, withVideo: true })}
        endCall={endCall}
      />
    </div>
  );
}
