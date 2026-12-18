import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { SocketProvider } from './context/SocketContext.js';
import { AuthModal } from './components/AuthModal.js';
import { NotificationToast } from './components/NotificationToast.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { CatalogPage } from './pages/CatalogPage.js';
import { MovieDetailPage } from './pages/MovieDetailPage.js';
import { FavoritesPage } from './pages/FavoritesPage.js';
import { HistoryPage } from './pages/HistoryPage.js';
import { VideoPlayer } from './components/VideoPlayer.js';
import { Movie, Episode } from './types/index.js';
import { apiClient } from './api/client.js';
import { User as UserIcon, LogOut } from 'lucide-react';

const MainApp: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [prevView, setPrevView] = useState<string>('dashboard');
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [selectedMovieId, setSelectedMovieId] = useState<number | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('resetToken');
    if (token) {
      setResetToken(token);
      setIsAuthOpen(true);
    }
  }, []);


  const [playbackState, setPlaybackState] = useState<{
    movieId: number;
    episodeId?: number | null;
    title: string;
    videoUrl: string;
    trailerUrl?: string;
    kinopoiskId?: number | null;
    imdbId?: string | null;
    initialTime: number;
    durationMinutes?: number;
    episodes?: Episode[];
  } | null>(null);

  const startPlayback = async (movieId: number, time = 0, episodeId?: number | null) => {
    try {
      const res = await apiClient.getMovieById(movieId);
      const m = res.movie;
      let activeEpisodeId = episodeId || null;
      let url = m.video_url || 'https://vjs.zencdn.net/v/oceans.mp4';
      let title = m.title;
      let durationMinutes = m.duration_minutes || 120;


      if (m.type === 'series' && m.episodes && m.episodes.length > 0) {
        const ep = activeEpisodeId
          ? m.episodes.find((e: Episode) => e.id === activeEpisodeId) || m.episodes[0]
          : m.episodes[0];
        activeEpisodeId = ep.id;
        url = ep.video_url || url;
        title = `${m.title} — S${ep.season_number || 1}:E${ep.episode_number} ${ep.title}`;
        if (ep.duration_minutes) {
          durationMinutes = ep.duration_minutes;
        }
      }

      setPlaybackState({
        movieId,
        episodeId: activeEpisodeId,
        title,
        videoUrl: url || 'https://vjs.zencdn.net/v/oceans.mp4',
        trailerUrl: m.trailer_url,
        kinopoiskId: m.kinopoisk_id || null,
        imdbId: m.imdb_id || null,
        initialTime: time || 0,
        durationMinutes,
        episodes: m.episodes || [],
      });
      setCurrentView('watch');
    } catch (err) {
      console.error('Failed to load playback movie:', err);
    }
  };

  const handleSelectMovie = (movie: Movie) => {
    setPrevView(currentView);
    setSelectedMovieId(movie.id);
    setCurrentView('movieDetail');
  };

  const handleLogout = () => {
    logout();
    setPlaybackState(null);
    setSelectedMovieId(null);
    setCurrentView('dashboard');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col selection:bg-[#E50914] selection:text-white relative">

      {currentView === 'dashboard' && (
        <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-30 pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto select-none">
            <span className="text-sm font-black tracking-widest text-[#E50914]">STREAMLY</span>
            {isAuthenticated && user?.username && (
              <>
                <span className="text-sm font-black text-[#E50914]">|</span>
                <span className="text-sm font-black tracking-widest text-[#E50914]">
                  {user.username}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 pointer-events-auto">
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="p-2.5 bg-[#141414]/80 hover:bg-[#E50914] text-neutral-300 hover:text-white rounded-full transition-colors border border-[#262626]"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setIsAuthOpen(true)}
                className="p-2.5 bg-[#141414]/80 hover:bg-[#E50914] text-neutral-300 hover:text-white rounded-full transition-colors border border-[#262626]"
                title="Sign In"
              >
                <UserIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}


      {currentView === 'watch' && playbackState ? (
        <VideoPlayer
          movieId={playbackState.movieId}
          episodeId={playbackState.episodeId}
          videoUrl={playbackState.videoUrl}
          title={playbackState.title}
          durationMinutes={playbackState.durationMinutes}
          initialTime={playbackState.initialTime}
          episodes={playbackState.episodes}
          onPlayEpisode={(mId, time, epId) => startPlayback(mId, time || 0, epId)}
          onBack={() => {
            setPlaybackState(null);
            setCurrentView(prevView || 'dashboard');
          }}
        />
      ) : (
        <main className="flex-1 w-full">
          {currentView === 'dashboard' && (
            <DashboardPage
              onNavigate={(v) => setCurrentView(v)}
              onPlayMovie={(id, time, epId) => startPlayback(id, time, epId)}
              onOpenAuth={() => setIsAuthOpen(true)}
            />
          )}

          {currentView === 'catalog' && (
            <CatalogPage
              onBack={() => setCurrentView('dashboard')}
              onSelectMovie={handleSelectMovie}
              onPlayMovie={(m) => startPlayback(m.id, 0)}
              onOpenAuth={() => setIsAuthOpen(true)}
            />
          )}

          {currentView === 'movieDetail' && selectedMovieId && (
            <MovieDetailPage
              movieId={selectedMovieId}
              onBack={() => setCurrentView(prevView || 'catalog')}
              onPlay={(id, time, epId) => startPlayback(id, time, epId)}
              onOpenAuth={() => setIsAuthOpen(true)}
            />
          )}

          {currentView === 'favorites' && (
            <FavoritesPage
              onBack={() => setCurrentView('dashboard')}
              onSelectMovie={handleSelectMovie}
              onPlayMovie={(m) => startPlayback(m.id, 0)}
            />
          )}

          {currentView === 'history' && (
            <HistoryPage
              onBack={() => setCurrentView('dashboard')}
              onSelectMovie={(id) => {
                setPrevView('history');
                setSelectedMovieId(id);
                setCurrentView('movieDetail');
              }}
              onPlay={(id, time, epId) => startPlayback(id, time, epId)}
            />
          )}
        </main>
      )}

      <AuthModal
        isOpen={isAuthOpen}
        initialResetToken={resetToken}
        onClose={() => {
          setIsAuthOpen(false);
          if (resetToken) {
            setResetToken(null);
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        }}
        onSuccess={() => setCurrentView('dashboard')}
      />
      <NotificationToast
        onOpenMovie={(id) => {
          setPrevView(currentView);
          setSelectedMovieId(id);
          setCurrentView('movieDetail');
        }}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <MainApp />
      </SocketProvider>
    </AuthProvider>
  );
}
