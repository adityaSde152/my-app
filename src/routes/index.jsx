import { Routes, Route } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import Home from '../pages/Home';
import Connect from '../pages/Connect';
import Login from '../components/features/Auth/Login';
import Signup from '../components/features/Auth/Signup';
import Dashboard from '../pages/Dashboard';
import ChatRoom from '../pages/ChatRoom';
import NotFound from '../pages/NotFound';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      {/* No-backend mode — public, no login required. This is the live path today. */}
      <Route path="/connect" element={<Connect />} />

      {/* Account-based mode — scaffolded, becomes usable once /server is connected. */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route element={<PrivateRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/chat/:peerUserId" element={<ChatRoom />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
