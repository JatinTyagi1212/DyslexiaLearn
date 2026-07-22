import express from 'express';
import cors from 'cors';

import authRouter from './routes/auth.js';
import usersRouter from './routes/users.js';
import modulesRouter from './routes/modules.js';
import scoresRouter from './routes/scores.js';
import leaderboardRouter from './routes/leaderboard.js';
import liveclassesRouter from './routes/liveclasses.js';

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors({
  origin: '*', // Wildcard enabled to accept requests from Vercel
  credentials: true
}));
app.use(express.json());

// Mount routers
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/modules', modulesRouter);
app.use('/api/scores', scoresRouter);
app.use('/api/leaderboard', leaderboardRouter);
app.use('/api/liveclasses', liveclassesRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server with error handling
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

// Handle port in use error
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use!`);
    console.error('Please close the other process or use: netstat -ano | findstr ":3002"');
    console.error('Then run: taskkill /PID <PID> /F');
    process.exit(1);
  } else {
    throw err;
  }
});