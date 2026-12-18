import React, { useState, useEffect } from 'react';
import { ArrowLeft, Play, Star, Heart, Clock, CheckCircle2, Tv } from 'lucide-react';
import { Movie, Episode } from '../types/index.js';
import { apiClient } from '../api/client.js';
import { ReviewSection } from '../components/ReviewSection.js';
import { useAuth } from '../context/AuthContext.js';

interface MovieDetailPageProps {
  movieId: number;
  onBack: () => void;
  onPlay: (movieId: number, time?: number, episodeId?: number | null) => void;
  onOpenAuth: () => void;
}

export const MovieDetailPage: React.FC<MovieDetailPageProps> = ({
  movieId,
  onBack,
  onPlay,
  onOpenAuth,
}) => {
  const { isAuthenticated } = useAuth();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);

  const fetchMovie = async () => {
    try {
      const res = await apiClient.getMovieById(movieId);
      setMovie(res.movie);
      if (res.movie.episodes && res.movie.episodes.length > 0) {
        setSelectedEpisode(res.movie.episodes[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    fetchMovie();
  }, [movieId]);

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) return onOpenAuth();
    if (!movie) return;
    try {
      const res = await apiClient.toggleFavorite(movie.id);
      setMovie({ ...movie, isFavorite: res.isFavorite });
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleWatchLater = async () => {
    if (!isAuthenticated) return onOpenAuth();
    if (!movie) return;
    try {
      const res = await apiClient.toggleWatchLater(movie.id);
      setMovie({ ...movie, isWatchLater: res.isWatchLater });
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleWatched = async () => {
    if (!isAuthenticated) return onOpenAuth();
    if (!movie) return;
    try {
      const res = await apiClient.toggleWatched(movie.id);
      setMovie({ ...movie, isWatched: res.isWatched });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !movie) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#E50914] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const hasProgress = movie.watchHistory && movie.watchHistory.progress_seconds > 0;
  const progressSecs = movie.watchHistory?.progress_seconds || 0;

  return (
    <div className="min-h-screen pb-16 animate-fade-in">

      <div className="relative w-full overflow-hidden bg-[#0D0D0D] border-b border-[#1E1E1E]">

        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src={movie.backdrop_url || movie.poster_url}
            alt={movie.title}
            className="w-full h-full object-cover opacity-15 filter blur-3xl scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/40 via-[#0A0A0A]/80 to-[#0A0A0A]" />
        </div>


        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-2">
          <button
            onClick={onBack}
            className="p-3 bg-[#141414]/90 hover:bg-[#E50914] text-white rounded-full transition-colors border border-[#262626] shadow-lg"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>


        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pb-8 pt-2">
          <div className="flex flex-col md:flex-row items-start gap-6 sm:gap-8">

            <div className="relative group w-36 sm:w-48 md:w-56 aspect-[2/3] flex-shrink-0 rounded-2xl overflow-hidden border border-[#262626] shadow-2xl bg-[#141414]">
              <img
                src={movie.poster_url}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
            </div>


            <div className="flex-1 space-y-4">

              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-neutral-400">
                <span className="bg-[#E50914] text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  {movie.type === 'series' ? 'Series' : 'Movie'}
                </span>
                <span className="bg-[#1A1A1A] px-2.5 py-0.5 rounded-full border border-[#262626]">
                  {movie.year}
                </span>
                {movie.duration_minutes > 0 && (
                  <span className="bg-[#1A1A1A] px-2.5 py-0.5 rounded-full border border-[#262626]">
                    {movie.duration_minutes}m
                  </span>
                )}
                <div className="flex items-center gap-1 bg-black/80 px-2.5 py-0.5 rounded-full border border-white/10 font-bold text-white">
                  <Star className="w-3.5 h-3.5 fill-[#E50914] text-[#E50914]" />
                  <span>{movie.rating ? Number(movie.rating).toFixed(1) : '—'}</span>
                </div>
                {movie.genres && movie.genres.map((g) => (
                  <span
                    key={g.id || g.slug}
                    className="bg-[#141414] text-neutral-300 px-2.5 py-0.5 rounded-full border border-[#262626] text-[11px]"
                  >
                    {g.name}
                  </span>
                ))}
              </div>


              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                {movie.title}
              </h1>


              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  onClick={() =>
                    onPlay(
                      movie.id,
                      hasProgress ? progressSecs : 0,
                      selectedEpisode?.id || null
                    )
                  }
                  className="bg-[#E50914] hover:bg-[#b80710] text-white font-bold px-6 py-3 rounded-full flex items-center gap-2.5 transition-all shadow-xl shadow-[#E50914]/30"
                  title="Play"
                >
                  <Play className="w-5 h-5 fill-current translate-x-0.5" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {hasProgress ? 'Continue' : 'Play'}
                  </span>
                </button>

                <button
                  onClick={handleToggleFavorite}
                  className={`p-3 rounded-full border transition-all ${
                    movie.isFavorite
                      ? 'bg-[#E50914] border-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                      : 'bg-[#141414] border-[#262626] text-white hover:border-[#E50914]'
                  }`}
                  title="Favorite"
                >
                  <Heart className={`w-5 h-5 ${movie.isFavorite ? 'fill-current' : ''}`} />
                </button>

                <button
                  onClick={handleToggleWatchLater}
                  className={`p-3 rounded-full border transition-all ${
                    movie.isWatchLater
                      ? 'bg-[#E50914] border-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                      : 'bg-[#141414] border-[#262626] text-white hover:border-[#E50914]'
                  }`}
                  title="Watch Later"
                >
                  <Clock className="w-5 h-5" />
                </button>

                <button
                  onClick={handleToggleWatched}
                  className={`p-3 rounded-full border transition-all ${
                    movie.isWatched
                      ? 'bg-[#E50914] border-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                      : 'bg-[#141414] border-[#262626] text-white hover:border-[#E50914]'
                  }`}
                  title={movie.isWatched ? 'Watched' : 'Mark as Watched'}
                >
                  <CheckCircle2 className="w-5 h-5" />
                </button>
              </div>


              <div className="pt-2">
                <p className="text-neutral-300 text-sm leading-relaxed max-w-3xl">
                  {movie.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>


      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-6 space-y-6">

        {movie.type === 'series' && movie.episodes && movie.episodes.length > 0 && (
          <div className="bg-[#141414] border border-[#222222] rounded-3xl p-6">
            <div className="flex items-center gap-2 mb-4 text-xs uppercase tracking-wider font-bold text-neutral-400">
              <Tv className="w-4 h-4 text-[#E50914]" /> Season 1 Episodes
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {movie.episodes.map((ep) => (
                <div
                  key={ep.id}
                  onClick={() => onPlay(movie.id, 0, ep.id)}
                  className="bg-[#1A1A1A] border border-[#262626] hover:border-[#E50914] rounded-2xl p-4 cursor-pointer transition-all flex items-center justify-between group"
                >
                  <div>
                    <span className="text-[10px] font-bold text-[#E50914] uppercase">
                      EP {ep.episode_number}
                    </span>
                    <h4 className="text-sm font-bold text-white group-hover:text-[#E50914] transition-colors line-clamp-1">
                      {ep.title}
                    </h4>
                  </div>

                  <div className="w-8 h-8 rounded-full bg-black/60 group-hover:bg-[#E50914] flex items-center justify-center text-white transition-all">
                    <Play className="w-3.5 h-3.5 fill-current translate-x-0.5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}


        <ReviewSection
          movieId={movie.id}
          onRatingUpdated={(newAvg) =>
            setMovie((prev) => (prev ? { ...prev, rating: newAvg, isWatched: true } : null))
          }
          onOpenAuth={onOpenAuth}
        />
      </div>
    </div>
  );
};
