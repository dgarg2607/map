import jwt from 'jsonwebtoken';

export function signAccessToken(payload, expiresIn = '15m') {
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn });
}

export function signRefreshToken(payload, expiresIn = '7d') {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
}

