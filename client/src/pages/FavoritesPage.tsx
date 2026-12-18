import React, { useState, useEffect } from 'react';
import { Star, Clock, CheckCircle2, Film, Trash2, Play, ArrowLeft, Heart } from 'lucide-react';
import { Movie } from '../types/index.js';
import { apiClient } from '../api/client.js';

interface FavoritesPageProps {
  onBack: () => void;
  onSelectMovie: (movie: Movie) => void;
  onPlayMovie: (movie: Movie) => void;
}

export const FavoritesPage: React.FC<FavoritesPageProps> = ({
  onBack,
  onSelectMovie,
  onPlayMovie,
}) => {
  const [activeTab, setActiveTab] = useState<'favorites' | 'watchLater' | 'watched'>('favorites');
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [watchLater, setWatchLater] = useState<Movie[]>([]);
  const [watched, setWatched] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadLists = async () => {
    setLoading(true);
    try {
      const [favRes, laterRes, watchedRes] = await Promise.all([
        apiClient.getFavorites(),
        apiClient.getWatchLater(),
        apiClient.getWatched(),
      ]);
      setFavorites(favRes.movies || []);
      setWatchLater(laterRes.movies || []);
      setWatched(watchedRes.movies || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLists();
  }, []);

  const handleRemoveFavorite = async (movieId: number) => {
    try {
      await apiClient.toggleFavorite(movieId);
      setFavorites((prev) => prev.filter((m) => m.id !== movieId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveWatchLater = async (movieId: number) => {
    try {
      await apiClient.toggleWatchLater(movieId);
      setWatchLater((prev) => prev.filter((m) => m.id !== movieId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveWatched = async (movieId: number) => {
    try {
      await apiClient.toggleWatched(movieId);
      setWatched((prev) => prev.filter((m) => m.id !== movieId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleFavoriteFromWatched = async (movieId: number) => {
    try {
      const res = await apiClient.toggleFavorite(movieId);
      setWatched((prev) =>
        prev.map((m) => (m.id === movieId ? { ...m, isFavorite: res.isFavorite } : m))
      );
      if (res.isFavorite) {
        const item = watched.find((m) => m.id === movieId);
        if (item && !favorites.some((f) => f.id === movieId)) {
          setFavorites((prev) => [{ ...item, isFavorite: true }, ...prev]);
        }
      } else {
        setFavorites((prev) => prev.filter((f) => f.id !== movieId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const currentList =
    activeTab === 'favorites'
      ? favorites
      : activeTab === 'watchLater'
      ? watchLater
      : watched;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">

      <div className="flex items-center justify-between gap-4 mb-8">
        <button
          onClick={onBack}
          className="p-3 bg-[#141414] hover:bg-[#E50914] text-white rounded-full transition-colors border border-[#262626]"
          title="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>


        <div className="flex items-center gap-1.5 bg-[#141414] p-1 rounded-full border border-[#222222]">
          <button
            onClick={() => setActiveTab('favorites')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              activeTab === 'favorites'
                ? 'bg-[#E50914] text-white shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
            title="Favorites"
          >
            <Star className="w-4 h-4 fill-current" />
            <span>{favorites.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('watchLater')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              activeTab === 'watchLater'
                ? 'bg-[#E50914] text-white shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
            title="Watch Later"
          >
            <Clock className="w-4 h-4" />
            <span>{watchLater.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('watched')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              activeTab === 'watched'
                ? 'bg-[#E50914] text-white shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
            title="Watched"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{watched.length}</span>
          </button>
        </div>
      </div>


      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-[#141414] rounded-2xl aspect-[2/3] animate-pulse" />
          ))}
        </div>
      ) : currentList.length === 0 ? (
        <div className="text-center py-24 bg-[#141414] rounded-3xl border border-[#222222]">
          <Film className="w-10 h-10 text-[#E50914] mx-auto mb-2 opacity-60" />
          <span className="text-xs text-neutral-400">Empty</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {currentList.map((m) => (
            <div
              key={m.id}
              className="group relative bg-[#141414] rounded-2xl overflow-hidden border border-[#222222] hover:border-[#E50914] transition-all flex flex-col cursor-pointer select-none"
              onClick={() => onSelectMovie(m)}
            >
              <div className="relative aspect-[2/3] w-full overflow-hidden bg-black">
                <img
                  src={m.poster_url}
                  alt={m.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />


                {(m.userRating || (m as any).user_rating) && (
                  <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1 bg-black/85 px-2 py-0.5 rounded-full border border-white/15 text-[11px] font-bold text-white shadow-md">
                    <Star className="w-3 h-3 fill-[#E50914] text-[#E50914]" />
                    <span>{m.userRating || (m as any).user_rating}/10</span>
                  </div>
                )}

                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">
                  {activeTab === 'watched' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavoriteFromWatched(m.id);
                      }}
                      className={`p-2 rounded-full transition-colors border shadow-md ${
                        m.isFavorite
                          ? 'bg-[#E50914] text-white border-[#E50914] shadow-[#E50914]/30'
                          : 'bg-black/80 hover:bg-[#E50914] text-white border-white/10'
                      }`}
                      title={m.isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                    >
                      <Heart className={`w-3.5 h-3.5 ${m.isFavorite ? 'fill-current' : ''}`} />
                    </button>
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (activeTab === 'favorites') {
                        handleRemoveFavorite(m.id);
                      } else if (activeTab === 'watchLater') {
                        handleRemoveWatchLater(m.id);
                      } else {
                        handleRemoveWatched(m.id);
                      }
                    }}
                    className="p-2 bg-black/80 hover:bg-[#E50914] text-white rounded-full transition-colors border border-white/10 shadow-md"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayMovie(m);
                    }}
                    className="w-full bg-[#E50914] hover:bg-[#b80710] text-white py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </div>

              <div className="p-3 bg-[#141414] flex items-center justify-between">
                <h3 className="font-bold text-xs text-white line-clamp-1">{m.title}</h3>
                <span className="text-[11px] text-neutral-500 font-mono ml-2">{m.year}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
