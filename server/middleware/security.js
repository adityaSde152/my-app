import rateLimit from 'express-rate-limit';

/**
 * These ARE active (not commented) — rate limiting and headers cost
 * nothing to have on even before the rest of the backend is wired up,
 * and are cheap insurance against brute-force / basic scanning traffic.
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20, // 20 attempts per 15 min per IP across register+login
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Try again later.' },
});

export const generalRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
});
