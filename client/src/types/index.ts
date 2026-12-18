export type UserRole = 'viewer' | 'guest';

export interface User {
  id: number;
  username: string;
  email: string;
  role: UserRole;
}

export interface Genre {
  id: number;
  name: string;
  slug: string;
  icon: string;
}

export interface Episode {
  id: number;
  movie_id: number;
  season_number: number;
  episode_number: number;
  title: string;
  duration_minutes: number;
  video_url: string;
}

export interface Movie {
  id: number;
  kinopoisk_id?: number | null;
  imdb_id?: string | null;
  title: string;
  original_title?: string;
  description: string;
  year: number;
  duration_minutes: number;
  type: 'movie' | 'series';
  poster_url: string;
  backdrop_url?: string;
  video_url?: string;
  trailer_url?: string;
  rating: number;
  created_at?: string;
  genres?: Genre[];
  episodes?: Episode[];
  isFavorite?: boolean;
  isWatchLater?: boolean;
  isWatched?: boolean;
  watchHistory?: {
    progress_seconds: number;
    duration_seconds: number;
    updated_at: string;
  } | null;
  userRating?: number | null;
  userReview?: string | null;
}

export interface ContinueWatchingItem {
  history_id: number;
  movie_id: number;
  episode_id?: number | null;
  progress_seconds: number;
  duration_seconds: number;
  updated_at: string;
  title: string;
  original_title?: string;
  description?: string;
  poster_url: string;
  backdrop_url?: string;
  type: 'movie' | 'series';
  trailer_url?: string;
  video_url?: string;
  rating: number;
  episode_title?: string;
  season_number?: number;
  episode_number?: number;
}

export interface Review {
  id: number;
  movie_id: number;
  user_id: number;
  username: string;
  rating: number;
  text: string;
  created_at: string;
  is_own?: boolean | number;
}

export interface NotificationItem {
  id: string;
  type: 'new_movie' | 'new_episode' | 'system' | 'recommendation';
  title: string;
  message: string;
  movieId?: number;
  episodeId?: number;
  timestamp: string;
}
