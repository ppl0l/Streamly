import React, { useState, useEffect } from 'react';
import { Clock, Play, ArrowLeft } from 'lucide-react';
import { apiClient } from '../api/client.js';

interface HistoryPageProps {
  onBack: () => void;
  onPlay: (movieId: number, time?: number, episodeId?: number | null) => void;
  onSelectMovie: (movieId: number) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ onBack, onPlay, onSelectMovie }) => {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const res = await apiClient.getHistory();
      setHistory(res.history || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkWatched = async (e: React.MouseEvent, movieId: number) => {
    e.stopPropagation();
    try {
      await apiClient.markAsWatched(movieId);
      setHistory((prev) => prev.filter((item) => item.movie_id !== movieId));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const formatSeconds = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={onBack}
          className="p-3 bg-[#141414] hover:bg-[#E50914] text-white rounded-full transition-colors border border-[#262626]"
          title="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 bg-[#141414] rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="text-center py-24 bg-[#141414] rounded-3xl border border-[#222222]">
          <Clock className="w-10 h-10 text-[#E50914] mx-auto mb-2 opacity-60" />
          <span className="text-xs text-neutral-400">Empty</span>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => {
            const percent = item.duration_seconds
              ? Math.min((item.progress_seconds / item.duration_seconds) * 100, 100)
              : 0;

            return (
              <div
                key={item.history_id}
                className="bg-[#141414] border border-[#222222] hover:border-[#E50914] rounded-2xl p-4 flex items-center justify-between gap-4 transition-all group"
              >
                <div
                  className="flex items-center gap-4 cursor-pointer flex-1 min-w-0"
                  onClick={() => onSelectMovie(item.movie_id)}
                >
                  <img
                    src={item.poster_url}
                    alt={item.title}
                    className="w-12 h-16 object-cover rounded-xl border border-[#262626] flex-shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-white group-hover:text-[#E50914] transition-colors truncate">
                      {item.title}
                    </h3>


                    <div className="mt-2 max-w-sm">
                      <div className="w-full h-1 bg-[#262626] rounded-full overflow-hidden">
                        <div className="h-full bg-[#E50914]" style={{ width: `${percent}%` }} />
                      </div>
                      <div className="text-[11px] text-neutral-500 mt-1 font-mono">
                        {formatSeconds(item.progress_seconds)} / {formatSeconds(item.duration_seconds)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={(e) => handleMarkWatched(e, item.movie_id)}
                    className="px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:text-white bg-emerald-500/10 hover:bg-emerald-600 rounded-xl border border-emerald-500/20 hover:border-emerald-600 transition-all shadow-sm"
                    title="Save to Watched"
                  >
                    Watched
                  </button>
                  <button
                    onClick={() =>
                      onPlay(item.movie_id, item.progress_seconds, item.episode_id || null)
                    }
                    className="w-10 h-10 bg-[#E50914] hover:bg-[#b80710] text-white rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-lg flex-shrink-0"
                    title="Resume"
                  >
                    <Play className="w-4 h-4 fill-current translate-x-0.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
