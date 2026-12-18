import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Film, Play, Bookmark, X, Trash2 } from 'lucide-react';
import { apiClient } from '../api/client.js';
import { ContinueWatchingItem } from '../types/index.js';
import { useAuth } from '../context/AuthContext.js';

interface DashboardPageProps {
  onNavigate: (view: string) => void;
  onPlayMovie: (movieId: number, time?: number, episodeId?: number | null) => void;
  onOpenAuth: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onPlayMovie,
  onOpenAuth,
}) => {
  const { user, isAuthenticated } = useAuth();
  const [continueItem, setContinueItem] = useState<ContinueWatchingItem | null>(null);
  const [continueItems, setContinueItems] = useState<ContinueWatchingItem[]>([]);
  const [isContinueModalOpen, setIsContinueModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (isAuthenticated) {
      apiClient
        .getContinueWatching()
        .then((res) => {
          const list = res.items || (res.item ? [res.item] : []);
          setContinueItems(list);
          setContinueItem(list.length > 0 ? list[0] : null);
        })
        .catch(() => {
          setContinueItem(null);
          setContinueItems([]);
        });
    } else {
      setContinueItem(null);
      setContinueItems([]);
    }
  }, [isAuthenticated, user?.id]);

  const handleRemoveContinue = async (e: React.MouseEvent, item: ContinueWatchingItem) => {
    e.stopPropagation();
    try {
      await apiClient.removeFromContinueWatching(item.movie_id, {
        historyId: item.history_id,
        episodeId: item.episode_id,
      });
      setContinueItems((prev) => {
        const next = prev.filter((i) => i.history_id !== item.history_id);
        setContinueItem(next.length > 0 ? next[0] : null);
        if (next.length === 0) {
          setIsContinueModalOpen(false);
        }
        return next;
      });
    } catch (err) {
      console.error('Failed to remove continue item:', err);
    }
  };

  const handleMarkWatched = async (e: React.MouseEvent, item: ContinueWatchingItem) => {
    e.stopPropagation();
    try {
      await apiClient.markAsWatched(item.movie_id, {
        historyId: item.history_id,
        episodeId: item.episode_id,
      });
      setContinueItems((prev) => {
        const next = prev.filter((i) => i.history_id !== item.history_id);
        setContinueItem(next.length > 0 ? next[0] : null);
        if (next.length === 0) {
          setIsContinueModalOpen(false);
        }
        return next;
      });
    } catch (err) {
      console.error('Failed to mark movie as watched:', err);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-8 lg:p-14">

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 w-full max-w-7xl min-h-[75vh] h-auto lg:h-[82vh] py-8 lg:py-0">

        <motion.div
          whileHover={{ scale: 1.03 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          onClick={() => onNavigate('catalog')}
          className="group relative min-h-[260px] sm:min-h-[300px] lg:h-full bg-[#141414] rounded-3xl overflow-hidden cursor-pointer border border-[#222222] hover:border-[#E50914] shadow-2xl transition-all flex flex-col items-center justify-center p-6 sm:p-8 select-none"
        >

          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1200&auto=format&fit=crop"
              alt="Catalog"
              className="w-full h-full object-cover opacity-20 group-hover:opacity-35 group-hover:scale-105 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          </div>


          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-black/60 border border-[#2A2A2A] group-hover:border-[#E50914] flex items-center justify-center text-white mb-4 sm:mb-6 group-hover:animate-pulse-subtle transition-all shadow-2xl">
              <Film className="w-10 h-10 sm:w-12 sm:h-12 text-[#E50914] group-hover:scale-110 transition-transform" />
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-widest uppercase group-hover:text-[#E50914] transition-colors">
              CATALOG
            </h2>
          </div>
        </motion.div>


        <motion.div
          whileHover={{ scale: 1.03 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          onClick={() => {
            if (!isAuthenticated) {
              onOpenAuth();
            } else if (continueItems.length > 1) {
              setIsContinueModalOpen(true);
            } else if (continueItems.length === 1) {
              onPlayMovie(
                continueItems[0].movie_id,
                continueItems[0].progress_seconds,
                continueItems[0].episode_id
              );
            } else {
              onNavigate('catalog');
            }
          }}
          className="group relative min-h-[260px] sm:min-h-[300px] lg:h-full bg-[#141414] rounded-3xl overflow-hidden cursor-pointer border border-[#222222] hover:border-[#E50914] shadow-2xl transition-all flex flex-col items-center justify-center p-6 sm:p-8 select-none"
        >

          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1200&auto=format&fit=crop"
              alt="Continue"
              className="w-full h-full object-cover opacity-20 group-hover:opacity-35 group-hover:scale-105 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          </div>


          {continueItem && (
            <button
              onClick={(e) => handleRemoveContinue(e, continueItem)}
              className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/60 hover:bg-[#E50914] text-neutral-400 hover:text-white transition-all border border-white/10 hover:border-[#E50914] shadow-lg pointer-events-auto"
              title="Remove from Continue Watching"
            >
              <X className="w-4 h-4" />
            </button>
          )}


          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-black/60 border border-[#2A2A2A] group-hover:border-[#E50914] flex items-center justify-center text-white mb-4 sm:mb-6 group-hover:animate-pulse-subtle transition-all shadow-2xl">
              <Play className="w-10 h-10 sm:w-12 sm:h-12 fill-[#E50914] text-[#E50914] translate-x-1 group-hover:scale-110 transition-transform" />
            </div>

            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-widest uppercase group-hover:text-[#E50914] transition-colors">
              CONTINUE
            </h2>

            {continueItems.length > 0 && (
              <div className="mt-3 sm:mt-4 flex flex-col items-center gap-1.5">
                <span className="text-xs sm:text-sm font-bold text-neutral-300 line-clamp-1 max-w-[240px]">
                  {continueItems[0].title}
                </span>

                {continueItems[0].type === 'series' && (
                  <span className="text-[11px] text-neutral-400 font-medium line-clamp-1 max-w-[240px]">
                    {continueItems[0].episode_number
                      ? `S${continueItems[0].season_number || 1}:E${continueItems[0].episode_number} ${continueItems[0].episode_title ? `— ${continueItems[0].episode_title}` : ''}`
                      : continueItems[0].episode_title}
                  </span>
                )}

                {continueItems.length > 1 && (
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#E50914] bg-[#E50914]/20 border border-[#E50914]/40 px-2.5 py-0.5 rounded-full mt-0.5">
                    +{continueItems.length - 1} more in progress
                  </span>
                )}

                {continueItem && (
                  <button
                    onClick={(e) => handleMarkWatched(e, continueItem)}
                    className="px-3.5 py-1 rounded-full bg-white/5 hover:bg-emerald-600/30 text-neutral-300 hover:text-emerald-400 border border-white/10 hover:border-emerald-500/40 text-xs font-semibold transition-all pointer-events-auto mt-1"
                    title="Save to Watched"
                  >
                    Save to Watched
                  </button>
                )}
              </div>
            )}
          </div>
        </motion.div>


        <motion.div
          whileHover={{ scale: 1.03 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          onClick={() => {
            if (!isAuthenticated) {
              onOpenAuth();
            } else {
              onNavigate('favorites');
            }
          }}
          className="group relative min-h-[260px] sm:min-h-[300px] lg:h-full bg-[#141414] rounded-3xl overflow-hidden cursor-pointer border border-[#222222] hover:border-[#E50914] shadow-2xl transition-all flex flex-col items-center justify-center p-6 sm:p-8 select-none"
        >

          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=1200&auto=format&fit=crop"
              alt="My List"
              className="w-full h-full object-cover opacity-20 group-hover:opacity-35 group-hover:scale-105 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          </div>


          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-black/60 border border-[#2A2A2A] group-hover:border-[#E50914] flex items-center justify-center text-white mb-4 sm:mb-6 group-hover:animate-pulse-subtle transition-all shadow-2xl">
              <Bookmark className="w-10 h-10 sm:w-12 sm:h-12 fill-[#E50914] text-[#E50914] group-hover:scale-110 transition-transform" />
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-widest uppercase group-hover:text-[#E50914] transition-colors">
              MY LIST
            </h2>
          </div>
        </motion.div>
      </div>


      {isContinueModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-2xl bg-[#121212] border border-[#2A2A2A] rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-[#222222] mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#E50914]/20 border border-[#E50914]/40 flex items-center justify-center text-[#E50914]">
                  <Play className="w-5 h-5 fill-current translate-x-0.5" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">Continue Watching</h3>
                  <span className="text-xs text-neutral-400">
                    {continueItems.length} titles in progress
                  </span>
                </div>
              </div>

              <button
                onClick={() => setIsContinueModalOpen(false)}
                className="p-2 text-neutral-400 hover:text-white rounded-full bg-white/5 hover:bg-white/10 transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 pr-1 custom-scrollbar">
              {continueItems.map((item) => {
                return (
                  <div
                    key={item.history_id}
                    onClick={() => {
                      setIsContinueModalOpen(false);
                      onPlayMovie(item.movie_id, item.progress_seconds, item.episode_id);
                    }}
                    className="bg-[#1A1A1A] hover:bg-[#222222] border border-[#2A2A2A] hover:border-[#E50914] rounded-2xl p-3 sm:p-4 flex items-center justify-between gap-4 cursor-pointer transition-all group select-none"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <img
                        src={item.poster_url}
                        alt={item.title}
                        className="w-12 h-16 sm:w-14 sm:h-20 object-cover rounded-xl border border-[#333333] flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] uppercase font-bold text-[#E50914] tracking-wider">
                          {item.type === 'series' && item.episode_number
                            ? `EP ${item.episode_number}`
                            : item.type}
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-[#E50914] transition-colors truncate">
                          {item.title}
                        </h4>
                        {item.episode_title && (
                          <p className="text-xs text-neutral-400 truncate">
                            {item.episode_title}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={(e) => handleMarkWatched(e, item)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/20 hover:border-emerald-600 transition-all pointer-events-auto shadow-sm"
                        title="Save to Watched"
                      >
                        Watched
                      </button>
                      <button
                        onClick={(e) => handleRemoveContinue(e, item)}
                        className="p-2 text-neutral-400 hover:text-[#E50914] rounded-xl hover:bg-white/10 transition-colors pointer-events-auto"
                        title="Remove from Continue Watching"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="w-10 h-10 rounded-full bg-[#E50914] text-white flex items-center justify-center flex-shrink-0 group-hover:scale-110 shadow-lg shadow-[#E50914]/30 transition-transform">
                        <Play className="w-4 h-4 fill-current translate-x-0.5" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
