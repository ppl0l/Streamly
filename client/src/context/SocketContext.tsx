import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { NotificationItem } from '../types/index.js';
import { useAuth } from './AuthContext.js';

interface SocketContextType {
  socket: Socket | null;
  notifications: NotificationItem[];
  dismissNotification: (id: string) => void;
  clearAllNotifications: () => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const s: Socket = io('/', {
      auth: {
        token: token || undefined,
      },
      transports: ['websocket', 'polling'],
    });

    s.on('connect', () => {
      console.log('[Socket] Connected to server, id:', s.id);
      if (user?.id) {
        s.emit('join_user_room', user.id);
      }
    });

    s.on('notification', (payload: NotificationItem) => {
      console.log('[Socket] Received real-time notification:', payload);
      setNotifications((prev) => [payload, ...prev]);


      try {
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(payload.title, { body: payload.message });
        }
      } catch {

      }
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [user?.id, token]);

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        notifications,
        dismissNotification,
        clearAllNotifications,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
