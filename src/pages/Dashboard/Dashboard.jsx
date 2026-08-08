import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useAppStore } from '../../store';
import Avatar from '../../components/common/Avatar';
import Button from '../../components/common/Button';

/**
 * Presence list — who's online right now. Wire this to a
 * 'presence:update' socket event from the backend once it's live;
 * this scaffold shows the shape only.
 */
export default function Dashboard() {
  const { user, logout } = useAuth();
  const onlineUsers = useAppStore((s) => s.onlineUsers);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white px-6 py-10">
      <header className="mx-auto mb-8 flex max-w-2xl items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar name={user?.name || 'You'} />
          <div>
            <p className="text-sm font-medium text-gray-900">{user?.name || 'You'}</p>
            <p className="text-mono-label">Signed in</p>
          </div>
        </div>
        <Button variant="ghost" onClick={logout}>Sign out</Button>
      </header>

      <div className="mx-auto max-w-2xl">
        <h2 className="text-mono-label mb-3">Online now</h2>
        {onlineUsers.length === 0 ? (
          <p className="text-sm text-gray-400">
            No one else is online right now. Presence updates arrive over the
            signaling socket once the backend is connected.
          </p>
        ) : (
          <ul className="space-y-2">
            {onlineUsers.map((peer) => (
              <li
                key={peer.id}
                className="flex items-center justify-between rounded-md border border-gray-100 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={peer.name} online />
                  <span className="text-sm text-gray-900">{peer.name}</span>
                </div>
                <Button onClick={() => navigate(`/chat/${peer.id}`)}>Connect</Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
