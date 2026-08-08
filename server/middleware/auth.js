// import jwt from 'jsonwebtoken';
// import User from '../models/User.js';

/**
 * Verifies the `Authorization: Bearer <token>` header on protected REST
 * routes. Left inert until JWT secrets + MongoDB are configured.
 */
export async function requireAuth(_req, res, next) {
  // const header = req.headers.authorization;
  // const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
  // if (!token) return res.status(401).json({ message: 'Not authenticated.' });
  //
  // try {
  //   const { sub } = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  //   const user = await User.findById(sub);
  //   if (!user) return res.status(401).json({ message: 'User no longer exists.' });
  //   req.user = user;
  //   return next();
  // } catch {
  //   return res.status(401).json({ message: 'Invalid or expired token.' });
  // }

  return res.status(501).json({ message: 'Auth middleware not enabled yet.' });
}

/**
 * Same verification, but for the Socket.IO handshake (see socket/signaling.js).
 * Rejects the connection outright if the token is missing/invalid, so no
 * signaling event is ever processed for an unauthenticated socket.
 */
export function socketAuthMiddleware(_socket, next) {
  // const token = socket.handshake.auth?.token;
  // if (!token) return next(new Error('Unauthorized'));
  // try {
  //   const { sub } = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  //   socket.userId = sub;
  //   return next();
  // } catch {
  //   return next(new Error('Unauthorized'));
  // }

  next(new Error('Socket auth not enabled yet — see server/middleware/auth.js'));
}
