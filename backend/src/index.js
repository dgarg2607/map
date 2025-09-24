import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Server as SocketIOServer } from 'socket.io';
import { PrismaClient } from '@prisma/client';
import authRouter from './routes/auth.js';
import reportsRouter from './routes/reports.js';
import alertsRouter from './routes/alerts.js';
import trafficRouter from './routes/traffic.js';

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

export const prisma = new PrismaClient();
export const sockets = io;

app.use(cors());
app.use(helmet());
app.use(express.json({ limit: '5mb' }));
app.use(rateLimit({ windowMs: 60_000, limit: 300 }));

io.of('/live-traffic');
io.of('/reports');

app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/auth', authRouter);
app.use('/reports', reportsRouter);
app.use('/alerts', alertsRouter);
app.use('/traffic', trafficRouter);

const port = process.env.PORT || 4000;
server.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${port}`);
});

