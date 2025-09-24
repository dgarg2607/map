import express from 'express';
import { prisma, sockets } from '../index.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const alerts = await prisma.alert.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(alerts);
});

router.post('/', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const { title, message, locationLat, locationLng, expiresAt } = req.body;
  const created = await prisma.alert.create({
    data: {
      title,
      message,
      locationLat,
      locationLng,
      createdBy: req.user.sub,
      expiresAt: expiresAt ? new Date(expiresAt) : null
    }
  });
  sockets.of('/live-traffic').emit('traffic_update', { type: 'alert', alert: created });
  res.status(201).json(created);
});

export default router;

