import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

import authRouter        from './routes/auth.js';
import usersRouter       from './routes/users.js';
import modulesRouter     from './routes/modules.js';
import scoresRouter      from './routes/scores.js';
import leaderboardRouter from './routes/leaderboard.js';
import liveclassesRouter from './routes/liveclasses.js';
import assignmentsRouter from './routes/assignments.js';
import telemetryRouter   from './routes/telemetryRoutes.js';
import ngoRouter         from './routes/ngo.js';

const app  = express();
const PORT = process.env.PORT || 3002;

// ── Connect to MongoDB ──────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dyslexialearn';

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected:', MONGO_URI))
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth',        authRouter);
app.use('/api/users',       usersRouter);
app.use('/api/modules',     modulesRouter);
app.use('/api/scores',      scoresRouter);
app.use('/api/leaderboard', leaderboardRouter);
app.use('/api/liveclasses', liveclassesRouter);
app.use('/api/assignments', assignmentsRouter);
app.use('/api/telemetry',   telemetryRouter);
app.use('/api/ngo',         ngoRouter);

// ── Health check ────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// ── Global error handler ────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ── Start ────────────────────────────────────────────────────────────────────
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use!`);
    process.exit(1);
  } else throw err;
});