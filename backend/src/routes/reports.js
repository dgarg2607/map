import express from 'express';
import { prisma, sockets } from '../index.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const reports = await prisma.report.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(reports);
});

router.post('/', requireAuth, async (req, res) => {
  const { description, locationLat, locationLng, imageUrl } = req.body;
  if (typeof locationLat !== 'number' || typeof locationLng !== 'number') {
    return res.status(400).json({ error: 'Invalid location' });
  }
  const created = await prisma.report.create({
    data: {
      userId: req.user.sub,
      description: description || '',
      locationLat,
      locationLng,
      imageUrl: imageUrl || null
    }
  });
  sockets.of('/reports').emit('new_report', created);
  res.status(201).json(created);
});

router.patch('/:id', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!['PENDING', 'APPROVED', 'REJECTED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const updated = await prisma.report.update({ where: { id }, data: { status } });
  sockets.of('/reports').emit('report_status_changed', updated);
  res.json(updated);
});

export default router;

