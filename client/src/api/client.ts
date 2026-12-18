import axios from 'axios';
import { Movie, Genre, ContinueWatchingItem, Review, User } from '../types/index.js';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('streamly_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {

      if (localStorage.getItem('streamly_token')) {
        localStorage.removeItem('streamly_token');
        localStorage.removeItem('streamly_user');
      }
    }
    return Promise.reject(error);
  }
);

export const apiClient = {

  login: async (credentials: { email: string; password: string }) => {
    const res = await api.post<{ success: boolean; token: string; user: User }>('/auth/login', credentials);
    return res.data;
  },
  register: async (data: { username: string; email: string; password: string; role?: string }) => {
    const res = await api.post<{ success: boolean; token: string; user: User }>('/auth/register', data);
    return res.data;
  },
  getMe: async () => {
    const res = await api.get<{ success: boolean; user: User }>('/auth/me');
    return res.data;
  },
  forgotPassword: async (identifier: string) => {
    const res = await api.post<{
      success: boolean;
      message: string;
      maskedEmail?: string;
      previewUrl?: string | null;
      resetUrl?: string;
    }>('/auth/forgot-password', { identifier });
    return res.data;
  },
  resetPassword: async (token: string, newPassword: string) => {
    const res = await api.post<{ success: boolean; message: string }>('/auth/reset-password', {
      token,
      newPassword,
    });
    return res.data;
  },


  getMovies: async (params?: { genre?: string; search?: string; type?: string; year?: number; sort?: string }) => {
    const res = await api.get<{ success: boolean; count: number; movies: Movie[] }>('/movies', { params });
    return res.data;
  },
  getMovieById: async (id: number) => {
    const res = await api.get<{ success: boolean; movie: Movie }>(`/movies/${id}`);
    return res.data;
  },
  getGenres: async () => {
    const res = await api.get<{ success: boolean; genres: Genre[] }>('/movies/genres');
    return res.data;
  },


  getFavorites: async () => {
    const res = await api.get<{ success: boolean; count: number; movies: Movie[] }>('/lists/favorites');
    return res.data;
  },
  toggleFavorite: async (movieId: number) => {
    const res = await api.post<{ success: boolean; isFavorite: boolean; message: string }>(`/lists/favorites/${movieId}`);
    return res.data;
  },
  getWatchLater: async () => {
    const res = await api.get<{ success: boolean; count: number; movies: Movie[] }>('/lists/watch-later');
    return res.data;
  },
  toggleWatchLater: async (movieId: number) => {
    const res = await api.post<{ success: boolean; isWatchLater: boolean; message: string }>(`/lists/watch-later/${movieId}`);
    return res.data;
  },
  getWatched: async () => {
    const res = await api.get<{ success: boolean; count: number; movies: Movie[] }>('/lists/watched');
    return res.data;
  },
  toggleWatched: async (movieId: number) => {
    const res = await api.post<{ success: boolean; isWatched: boolean; message: string }>(`/lists/watched/${movieId}`);
    return res.data;
  },
  markAsWatched: async (movieId: number, options?: { historyId?: number; episodeId?: number | null }) => {
    const res = await api.post<{ success: boolean; isWatched: boolean; message: string }>(
      `/lists/watched/${movieId}/add`,
      options || {}
    );
    return res.data;
  },


  getHistory: async () => {
    const res = await api.get<{ success: boolean; count: number; history: any[] }>('/history');
    return res.data;
  },
  getContinueWatching: async () => {
    const res = await api.get<{
      success: boolean;
      item: ContinueWatchingItem | null;
      items?: ContinueWatchingItem[];
      count?: number;
    }>('/history/continue');
    return res.data;
  },
  updateProgress: async (data: { movieId: number; episodeId?: number | null; progressSeconds: number; durationSeconds: number }) => {
    const res = await api.put<{ success: boolean; message: string }>('/history', data);
    return res.data;
  },
  removeFromContinueWatching: async (
    movieId: number,
    options?: { historyId?: number; episodeId?: number | null }
  ) => {
    const res = await api.delete<{ success: boolean; message: string }>(`/history/${movieId}`, {
      params: options,
    });
    return res.data;
  },


  getReviews: async (movieId: number) => {
    const res = await api.get<{ success: boolean; reviews: Review[]; stats: { averageRating: number; totalReviews: number } }>(`/movies/${movieId}/reviews`);
    return res.data;
  },
  addReview: async (movieId: number, data: { rating: number; text: string }) => {
    const res = await api.post<{ success: boolean; message: string; newAverageRating: number }>(`/movies/${movieId}/reviews`, data);
    return res.data;
  },
};

export default api;
