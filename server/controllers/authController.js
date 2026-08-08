// import bcrypt from 'bcryptjs';
// import jwt from 'jsonwebtoken';
// import User from '../models/User.js';

/**
 * Auth flow (uncomment + wire up once MongoDB is connected):
 *
 *  register(): hash password with bcrypt (cost 12), create User, issue
 *              a short-lived access token (returned in JSON body — kept
 *              in memory client-side, see AuthContext.jsx) + a long-lived
 *              refresh token (set as an httpOnly, Secure, SameSite=strict
 *              cookie — JS on the client can never read it, which is the
 *              main defense against XSS token theft).
 *
 *  login():    verify credentials, issue the same token pair.
 *
 *  refresh():  read the refresh cookie, verify it, issue a new access
 *              token. This is what lets a page reload restore a session
 *              without ever putting a long-lived secret in reachable JS.
 *
 *  logout():   clear the refresh cookie server-side.
 *
 * Rate limiting (see middleware/security.js) should wrap register/login
 * specifically — they're the endpoints brute-force attempts target.
 */

const COOKIE_OPTS = {
  httpOnly: true,
  secure: true, // requires HTTPS in production; fine on localhost over http for dev testing only if adjusted
  sameSite: 'strict',
  path: '/api/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days, keep in sync with JWT_REFRESH_EXPIRY
};

export async function register(_req, res) {
  // const { name, email, password } = req.body;
  // const existing = await User.findOne({ email });
  // if (existing) return res.status(409).json({ message: 'Email already registered.' });
  //
  // const passwordHash = await bcrypt.hash(password, 12);
  // const user = await User.create({ name, email, passwordHash });
  //
  // const accessToken = signAccessToken(user._id);
  // const refreshToken = signRefreshToken(user._id);
  // res.cookie('refreshToken', refreshToken, COOKIE_OPTS);
  // return res.status(201).json({ user, accessToken });

  return res.status(501).json({ message: 'Not implemented — backend not connected yet.' });
}

export async function login(_req, res) {
  // const { email, password } = req.body;
  // const user = await User.findOne({ email }).select('+passwordHash');
  // const valid = user && (await bcrypt.compare(password, user.passwordHash));
  // if (!valid) return res.status(401).json({ message: 'Invalid credentials.' });
  //
  // const accessToken = signAccessToken(user._id);
  // const refreshToken = signRefreshToken(user._id);
  // res.cookie('refreshToken', refreshToken, COOKIE_OPTS);
  // return res.json({ user, accessToken });

  return res.status(501).json({ message: 'Not implemented — backend not connected yet.' });
}

export async function refresh(_req, res) {
  // const token = req.cookies?.refreshToken;
  // if (!token) return res.status(401).json({ message: 'No refresh token.' });
  // try {
  //   const { sub } = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  //   const user = await User.findById(sub);
  //   if (!user) return res.status(401).json({ message: 'User no longer exists.' });
  //   return res.json({ user, accessToken: signAccessToken(user._id) });
  // } catch {
  //   return res.status(401).json({ message: 'Invalid or expired refresh token.' });
  // }

  return res.status(501).json({ message: 'Not implemented — backend not connected yet.' });
}

export async function logout(_req, res) {
  // res.clearCookie('refreshToken', { path: '/api/auth' });
  // return res.status(204).send();

  return res.status(501).json({ message: 'Not implemented — backend not connected yet.' });
}

export async function me(_req, res) {
  // req.user is attached by the requireAuth middleware
  // return res.json({ user: req.user });

  return res.status(501).json({ message: 'Not implemented — backend not connected yet.' });
}

// function signAccessToken(userId) {
//   return jwt.sign({ sub: userId }, process.env.JWT_ACCESS_SECRET, {
//     expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m',
//   });
// }
//
// function signRefreshToken(userId) {
//   return jwt.sign({ sub: userId }, process.env.JWT_REFRESH_SECRET, {
//     expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d',
//   });
// }
