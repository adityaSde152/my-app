import { useParams } from 'react-router-dom';
import ChatWindow from '../../components/features/Chat/ChatWindow';

export default function ChatRoom() {
  const { peerUserId } = useParams();
  // In a fully wired app, resolve peerName from the presence list / a
  // lightweight user lookup — placeholder here since backend isn't live yet.
  return <ChatWindow peerUserId={peerUserId} peerName={`User ${peerUserId?.slice(0, 6)}`} />;
}
