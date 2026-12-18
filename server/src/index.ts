import http from 'http';
import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { initDatabase } from './database/db.js';
import { seedDatabase } from './database/seed.js';
import { initSocketIO } from './sockets/socket.js';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middlewares/error.middleware.js';

const app = express();
const server = http.createServer(app);


app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());


app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'STREAMLY API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});


app.use('/api', apiRoutes);


const clientDistCandidates = [
  path.resolve(__dirname, '../../client/dist'),
  path.resolve(process.cwd(), '../client/dist'),
  path.resolve(process.cwd(), 'client/dist'),
];
const clientDistPath = clientDistCandidates.find((p) => fs.existsSync(path.join(p, 'index.html')));
if (clientDistPath) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    return res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}


app.use(errorHandler);


initSocketIO(server);


async function start() {
  server.listen(env.PORT, async () => {
    console.log(`[Streamly Server] Running at http://localhost:${env.PORT}`);
    console.log(`[Streamly Socket.IO] WebSocket server listening`);

    try {
      const dbReady = await initDatabase(1, 500);
      if (dbReady) {
        await seedDatabase();
      } else {
        console.warn('[Streamly DB] Warning: MySQL is not ready. Start the container with: "docker compose up -d"');
      }
    } catch (err: any) {
      console.error('[Streamly DB] Startup error:', err.message);
    }
  });
}

start();
