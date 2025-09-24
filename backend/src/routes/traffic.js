import express from 'express';
import { prisma } from '../index.js';

const router = express.Router();

router.get('/live', async (req, res) => {
  const { bbox } = req.query;
  // For demo, return recent TrafficData entries regardless of bbox
  const data = await prisma.trafficData.findMany({
    orderBy: { timestamp: 'desc' },
    take: 200
  });
  res.json({ bbox, data });
});

router.get('/heatmap', async (req, res) => {
  const { bbox, zoom } = req.query;
  const data = await prisma.trafficData.findMany({ take: 500, orderBy: { timestamp: 'desc' } });
  res.json({ bbox, zoom: Number(zoom || 12), data });
});

router.get('/analytics', async (req, res) => {
  const { from, to } = req.query;
  const start = from ? new Date(from) : new Date(Date.now() - 1000 * 60 * 60 * 24);
  const end = to ? new Date(to) : new Date();
  const data = await prisma.trafficData.findMany({
    where: { timestamp: { gte: start, lte: end } },
    orderBy: { timestamp: 'asc' }
  });
  res.json({ from: start, to: end, data });
});

export default router;

