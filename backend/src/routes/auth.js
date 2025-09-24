import express from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../index.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!email || !password || !name) return res.status(400).json({ error: 'Missing fields' });
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ error: 'Email in use' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { name, email, passwordHash, role: role === 'ADMIN' ? 'ADMIN' : 'DRIVER' } });
  const access_token = signAccessToken({ sub: user.id, role: user.role, email: user.email });
  const refresh_token = signRefreshToken({ sub: user.id });
  return res.json({ access_token, refresh_token });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const access_token = signAccessToken({ sub: user.id, role: user.role, email: user.email });
  const refresh_token = signRefreshToken({ sub: user.id });
  return res.json({ access_token, refresh_token });
});

router.post('/refresh', async (req, res) => {
  const { refresh_token } = req.body;
  if (!refresh_token) return res.status(400).json({ error: 'Missing refresh token' });
  try {
    const payload = verifyRefreshToken(refresh_token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) return res.status(401).json({ error: 'Invalid token' });
    const access_token = signAccessToken({ sub: user.id, role: user.role, email: user.email });
    return res.json({ access_token });
  } catch {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
});

export default router;

