import React from 'react';
import { motion } from 'framer-motion';
import { Play, Star, Clock, Heart } from 'lucide-react';
import { Movie } from '../types/index.js';

interface MovieCardProps {
  movie: Movie;
  onSelect: (movie: Movie) => void;
  onPlay: (movie: Movie) => void;
  onToggleFavorite?: (movie: Movie) => void;
  onToggleWatchLater?: (movie: Movie) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  onSelect,
  onPlay,
  onToggleFavorite,
  onToggleWatchLater,
}) => {
  return (
    <motion.div
      whileHover={{ scale: 1.04 }}
      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
      className="group relative bg-[#141414] rounded-2xl overflow-hidden cursor-pointer border border-[#222222] hover:border-[#E50914] shadow-lg transition-colors flex flex-col select-none"
      onClick={() => onSelect(movie)}
    >

      <div className="relative aspect-[2/3] w-full overflow-hidden bg-black">
        <img
          src={movie.poster_url}
          alt={movie.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />


        <div className="absolute top-2.5 left-2.5 bg-black/80 backdrop-blur-md px-2 py-0.5 rounded-lg flex items-center gap-1 text-xs font-bold text-white border border-white/10">
          <Star className="w-3 h-3 fill-[#E50914] text-[#E50914]" />
          <span>{movie.rating ? Number(movie.rating).toFixed(1) : '—'}</span>
        </div>


        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4 flex flex-col items-center justify-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPlay(movie);
            }}
            className="w-12 h-12 bg-[#E50914] hover:bg-[#b80710] text-white rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-2xl"
            title="Play"
          >
            <Play className="w-5 h-5 fill-current translate-x-0.5" />
          </button>

          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            {onToggleFavorite && (
              <button
                onClick={() => onToggleFavorite(movie)}
                className={`p-2.5 rounded-full border transition-all ${
                  movie.isFavorite
                    ? 'bg-[#E50914] border-[#E50914] text-white'
                    : 'bg-black/60 border-white/20 text-white hover:border-[#E50914]'
                }`}
                title="Favorite"
              >
                <Heart className={`w-4 h-4 ${movie.isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}

            {onToggleWatchLater && (
              <button
                onClick={() => onToggleWatchLater(movie)}
                className={`p-2.5 rounded-full border transition-all ${
                  movie.isWatchLater
                    ? 'bg-[#E50914] border-[#E50914] text-white'
                    : 'bg-black/60 border-white/20 text-white hover:border-[#E50914]'
                }`}
                title="Watch Later"
              >
                <Clock className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>


      <div className="p-3 bg-[#141414] flex items-center justify-between">
        <h3 className="font-bold text-xs sm:text-sm text-white line-clamp-1 group-hover:text-[#E50914] transition-colors">
          {movie.title}
        </h3>
        <span className="text-xs text-neutral-500 font-mono ml-2 flex-shrink-0">
          {movie.year}
        </span>
      </div>
    </motion.div>
  );
};
