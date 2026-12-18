import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Film, Tv, Bell, X, Play } from 'lucide-react';
import { useSocket } from '../context/SocketContext.js';
import { NotificationItem } from '../types/index.js';

interface NotificationToastProps {
  onOpenMovie?: (movieId: number) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({ onOpenMovie }) => {
  const { notifications, dismissNotification } = useSocket();

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {notifications.map((item) => (
          <SingleToast
            key={item.id}
            item={item}
            onDismiss={() => dismissNotification(item.id)}
            onOpenMovie={onOpenMovie}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

const SingleToast: React.FC<{
  item: NotificationItem;
  onDismiss: () => void;
  onOpenMovie?: (movieId: number) => void;
}> = ({ item, onDismiss, onOpenMovie }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, 7000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const getIcon = () => {
    switch (item.type) {
      case 'new_movie':
        return <Film className="w-5 h-5 text-[#E50914]" />;
      case 'new_episode':
        return <Tv className="w-5 h-5 text-[#E50914]" />;
      default:
        return <Bell className="w-5 h-5 text-[#E50914]" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      className="pointer-events-auto bg-[#1A1A1A] border border-[#E50914]/50 shadow-2xl rounded-xl p-4 text-white relative overflow-hidden backdrop-blur-md group"
    >
      <div className="absolute top-0 left-0 bottom-0 w-1 bg-[#E50914]" />

      <div className="flex items-start gap-3 pl-2">
        <div className="p-2 bg-black/60 rounded-lg flex-shrink-0 mt-0.5 border border-[#2A2A2A]">
          {getIcon()}
        </div>

        <div className="flex-1 pr-6">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#E50914]">STREAMLY</span>
            <span className="text-[10px] text-neutral-400">Just now</span>
          </div>
          <h4 className="text-sm font-bold text-white mt-0.5 line-clamp-1">{item.title}</h4>
          <p className="text-xs text-neutral-300 mt-1 line-clamp-2 leading-relaxed">{item.message}</p>

          {item.movieId && onOpenMovie && (
            <button
              onClick={() => {
                onOpenMovie(item.movieId!);
                onDismiss();
              }}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold bg-[#E50914] hover:bg-[#b80710] text-white px-3 py-1.5 rounded-md transition-colors"
            >
              <Play className="w-3 h-3 fill-current" /> Watch now
            </button>
          )}
        </div>

        <button
          onClick={onDismiss}
          className="absolute top-3 right-3 text-neutral-400 hover:text-white p-1 rounded-md transition-colors"
          title="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};
