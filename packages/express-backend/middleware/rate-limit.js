import rateLimit from "express-rate-limit";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

// strict limit for login and signup so passwords can't be guessed quickly
// only failed requests (status 400 and up) count, so normal logins never get blocked
export const authLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { error: "Too many attempts, try again later" },
});

// Limit normal API requests separately from Google photo requests.
export const generalLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 200,
  skip: (req) =>
    req.method === "GET" &&
    /^\/restaurants\/[^/]+\/google-photo\/?$/.test(req.path),
  message: { error: "Too many requests, try again later" },
});

// Limit photo requests without blocking the rest of the app.
export const photoLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 151,
  message: { error: "Too many photo requests, try again later" },
});
