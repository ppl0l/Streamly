import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  Flame,
  Rocket,
  Theater,
  Smile,
  Eye,
  Sparkles,
  Tv,
  Film,
  SlidersHorizontal,
  ArrowLeft,
} from 'lucide-react';
import { apiClient } from '../api/client.js';
import { Movie, Genre } from '../types/index.js';
import { MovieCard } from '../components/MovieCard.js';

interface CatalogPageProps {
  onBack: () => void;
  onSelectMovie: (movie: Movie) => void;
  onPlayMovie: (movie: Movie) => void;
  onOpenAuth: () => void;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  onBack,
  onSelectMovie,
  onPlayMovie,
  onOpenAuth,
}) => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const getGenreIcon = (slug: string) => {
    switch (slug) {
      case 'sci-fi':
        return <Rocket className="w-4 h-4" />;
      case 'action':
        return <Flame className="w-4 h-4" />;
      case 'drama':
        return <Theater className="w-4 h-4" />;
      case 'comedy':
        return <Smile className="w-4 h-4" />;
      case 'thriller':
        return <Eye className="w-4 h-4" />;
      case 'fantasy':
        return <Sparkles className="w-4 h-4" />;
      case 'series':
        return <Tv className="w-4 h-4" />;
      default:
        return <Film className="w-4 h-4" />;
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [moviesRes, genresRes] = await Promise.all([
        apiClient.getMovies({
          genre: selectedGenre !== 'all' ? selectedGenre : undefined,
          type: selectedType !== 'all' ? selectedType : undefined,
          search: searchQuery.trim() || undefined,
        }),
        apiClient.getGenres(),
      ]);

      setMovies(moviesRes.movies);
      setGenres(genresRes.genres);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedGenre, selectedType, searchQuery]);

  const handleToggleFavorite = async (movie: Movie) => {
    try {
      const res = await apiClient.toggleFavorite(movie.id);
      setMovies((prev) =>
        prev.map((m) => (m.id === movie.id ? { ...m, isFavorite: res.isFavorite } : m))
      );
    } catch (err) {
      onOpenAuth();
    }
  };

  const handleToggleWatchLater = async (movie: Movie) => {
    try {
      const res = await apiClient.toggleWatchLater(movie.id);
      setMovies((prev) =>
        prev.map((m) => (m.id === movie.id ? { ...m, isWatchLater: res.isWatchLater } : m))
      );
    } catch (err) {
      onOpenAuth();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">

      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-3 bg-[#141414] hover:bg-[#E50914] text-white rounded-full transition-colors border border-[#262626]"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>


          <div className="flex items-center gap-1 bg-[#141414] p-1 rounded-full border border-[#222222]">
            <button
              onClick={() => setSelectedType('all')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                selectedType === 'all'
                  ? 'bg-[#E50914] text-white shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setSelectedType('movie')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                selectedType === 'movie'
                  ? 'bg-[#E50914] text-white shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Movies
            </button>
            <button
              onClick={() => setSelectedType('series')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                selectedType === 'series'
                  ? 'bg-[#E50914] text-white shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Series
            </button>
          </div>
        </div>


        <div className="flex items-center gap-2 relative">
          <AnimatePresence>
            {isSearchOpen && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 220, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                className="relative overflow-hidden"
              >
                <input
                  type="text"
                  autoFocus
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#141414] border border-[#E50914] rounded-full py-2 pl-4 pr-8 text-xs text-white placeholder-neutral-500 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className={`p-2.5 rounded-full border transition-colors ${
              isSearchOpen || searchQuery
                ? 'bg-[#E50914] border-[#E50914] text-white'
                : 'bg-[#141414] border-[#262626] text-neutral-300 hover:border-[#E50914]'
            }`}
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
      </div>


      <div className="mb-8 overflow-x-auto py-4 px-1 scrollbar-none">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSelectedGenre('all')}
            className={`w-11 h-11 flex-shrink-0 flex items-center justify-center rounded-full border transition-all duration-200 ${
              selectedGenre === 'all'
                ? 'bg-[#E50914] border-[#E50914] text-white shadow-lg shadow-[#E50914]/40 ring-2 ring-[#E50914]/50'
                : 'bg-[#141414] border-[#222222] text-neutral-400 hover:text-white hover:border-[#E50914]/60 hover:bg-[#1A1A1A]'
            }`}
            title="All Genres"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          {genres.map((g) => {
            const isActive = selectedGenre === g.slug;
            return (
              <button
                key={g.id}
                onClick={() => setSelectedGenre(g.slug)}
                className={`w-11 h-11 flex-shrink-0 flex items-center justify-center rounded-full border transition-all duration-200 ${
                  isActive
                    ? 'bg-[#E50914] border-[#E50914] text-white shadow-lg shadow-[#E50914]/40 ring-2 ring-[#E50914]/50'
                    : 'bg-[#141414] border-[#222222] text-neutral-400 hover:text-white hover:border-[#E50914]/60 hover:bg-[#1A1A1A]'
                }`}
                title={g.name}
              >
                {getGenreIcon(g.slug)}
              </button>
            );
          })}
        </div>
      </div>


      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div
              key={n}
              className="bg-[#141414] rounded-2xl aspect-[2/3] animate-pulse border border-[#222222]"
            />
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className="text-center py-24 bg-[#141414] rounded-3xl border border-[#222222]">
          <Film className="w-10 h-10 text-[#E50914] mx-auto mb-2 opacity-60" />
          <span className="text-xs text-neutral-400">No titles found</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {movies.map((m) => (
            <MovieCard
              key={m.id}
              movie={m}
              onSelect={onSelectMovie}
              onPlay={onPlayMovie}
              onToggleFavorite={handleToggleFavorite}
              onToggleWatchLater={handleToggleWatchLater}
            />
          ))}
        </div>
      )}
    </div>
  );
};
