import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AuthenticatedUser } from '../middlewares/auth.middleware.js';
import { NotificationPayload } from '../types/index.js';

let io: Server | null = null;

export function initSocketIO(httpServer: HttpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
  });

  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');
    if (token) {
      try {
        const decoded = jwt.verify(token, env.JWT.SECRET) as AuthenticatedUser;
        (socket as any).user = decoded;
      } catch (err) {

      }
    }
    next();
  });

  io.on('connection', (socket: Socket) => {
    const user = (socket as any).user as AuthenticatedUser | undefined;

    if (user?.id) {
      const room = `user_${user.id}`;
      socket.join(room);
      console.log(`[Socket.IO] User ${user.username} (ID: ${user.id}) joined room ${room}`);
    } else {
      console.log(`[Socket.IO] Anonymous guest connected: ${socket.id}`);
    }


    socket.on('join_user_room', (userId: number) => {
      const room = `user_${userId}`;
      socket.join(room);
      console.log(`[Socket.IO] Socket ${socket.id} joined ${room}`);
    });

    socket.on('disconnect', () => {

    });
  });

  return io;
}

export function getIO(): Server {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
}

export function broadcastNotification(notification: Omit<NotificationPayload, 'id' | 'timestamp'>) {
  if (!io) return;
  const payload: NotificationPayload = {
    ...notification,
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
  };

  console.log('[Socket.IO] Broadcasting notification:', payload.title);
  io.emit('notification', payload);
}

export function sendUserNotification(userId: number, notification: Omit<NotificationPayload, 'id' | 'timestamp'>) {
  if (!io) return;
  const payload: NotificationPayload = {
    ...notification,
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
  };

  const room = `user_${userId}`;
  console.log(`[Socket.IO] Sending notification to ${room}:`, payload.title);
  io.to(room).emit('notification', payload);
}
