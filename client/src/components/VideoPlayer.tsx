import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  ArrowLeft,
  Tv,
  ChevronDown,
} from 'lucide-react';
import { Episode } from '../types/index.js';
import { apiClient } from '../api/client.js';
import { useAuth } from '../context/AuthContext.js';

interface VideoPlayerProps {
  movieId: number;
  episodeId?: number | null;
  videoUrl: string;
  title: string;
  durationMinutes?: number;
  initialTime?: number;
  episodes?: Episode[];
  onPlayEpisode?: (movieId: number, time?: number, episodeId?: number | null) => void;
  onBack: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  movieId,
  episodeId,
  videoUrl,
  title,
  durationMinutes = 120,
  initialTime = 0,
  episodes,
  onPlayEpisode,
  onBack,
}) => {
  const { isAuthenticated } = useAuth();
  const totalKnownDuration = (durationMinutes || 120) * 60;
  const isEmbed =
    videoUrl.includes('embed') ||
    videoUrl.includes('vidsrc') ||
    videoUrl.includes('multiembed') ||
    videoUrl.includes('youtube') ||
    videoUrl.includes('player') ||
    videoUrl.includes('streamingnow');


  const [watchElapsed, setWatchElapsed] = useState<number>(initialTime);


  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const episodesMenuRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(initialTime);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showControls, setShowControls] = useState<boolean>(true);
  const [isEpisodesOpen, setIsEpisodesOpen] = useState<boolean>(false);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);


  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (episodesMenuRef.current && !episodesMenuRef.current.contains(e.target as Node)) {
        setIsEpisodesOpen(false);
      }
    };
    if (isEpisodesOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isEpisodesOpen]);


  const syncProgress = useCallback(
    async (curTime: number, dur?: number) => {

      if (!isAuthenticated || curTime <= 0) return;
      const finalDur = dur && dur > 0 ? dur : totalKnownDuration;
      try {
        await apiClient.updateProgress({
          movieId,
          episodeId: episodeId || null,
          progressSeconds: Math.floor(curTime),
          durationSeconds: Math.floor(finalDur),
        });
      } catch (err) {

      }
    },
    [isAuthenticated, movieId, episodeId, totalKnownDuration]
  );


  const handleEnded = async () => {
    if (!isAuthenticated) {
      onBack();
      return;
    }
    try {
      await syncProgress(totalKnownDuration, totalKnownDuration);

      if (episodes && episodeId && onPlayEpisode) {
        const curIdx = episodes.findIndex((e) => e.id === episodeId);
        if (curIdx >= 0 && curIdx < episodes.length - 1) {
          const nextEp = episodes[curIdx + 1];
          onPlayEpisode(movieId, 0, nextEp.id);
          return;
        }
      }

      await apiClient.markAsWatched(movieId, { episodeId: episodeId || null });
      await apiClient.removeFromContinueWatching(movieId, { episodeId: episodeId || null });
      onBack();
    } catch (err) {
      console.error(err);
      onBack();
    }
  };

  const watchElapsedRef = useRef(watchElapsed);
  const embedDurationRef = useRef(totalKnownDuration);
  const hasExternalTimeRef = useRef(false);

  useEffect(() => {
    watchElapsedRef.current = watchElapsed;
  }, [watchElapsed]);

  useEffect(() => {
    embedDurationRef.current = totalKnownDuration;
    hasExternalTimeRef.current = false;
    if (isAuthenticated) {
      syncProgress(Math.max(1, initialTime), totalKnownDuration);
    }
  }, [videoUrl, totalKnownDuration, isAuthenticated, initialTime, syncProgress]);


  useEffect(() => {
    if (!isEmbed) return;

    const handleEmbedMessage = (event: MessageEvent) => {
      let data = event.data;
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      if (!data || typeof data !== 'object') return;

      let reportedTime: number | null = null;
      let reportedDuration: number | null = null;


      if (data.event === 'infoDelivery' && data.info) {
        if (typeof data.info.currentTime === 'number') reportedTime = data.info.currentTime;
        if (typeof data.info.duration === 'number' && data.info.duration > 0) reportedDuration = data.info.duration;
      }

      if (typeof data.currentTime === 'number') reportedTime = data.currentTime;
      else if (typeof data.time === 'number') reportedTime = data.time;
      else if (data.data && typeof data.data.currentTime === 'number') reportedTime = data.data.currentTime;
      else if (data.data?.progress && typeof data.data.progress.watched === 'number') {
        reportedTime = data.data.progress.watched;
        if (typeof data.data.progress.duration === 'number') reportedDuration = data.data.progress.duration;
      }

      if (typeof data.duration === 'number' && data.duration > 0) {
        reportedDuration = data.duration;
      }

      if (reportedDuration && reportedDuration > 0) {
        embedDurationRef.current = reportedDuration;
      }
      if (reportedTime !== null && reportedTime >= 0) {
        hasExternalTimeRef.current = true;
        watchElapsedRef.current = reportedTime;
        setWatchElapsed(reportedTime);
      }
    };

    window.addEventListener('message', handleEmbedMessage);
    return () => window.removeEventListener('message', handleEmbedMessage);
  }, [isEmbed]);


  useEffect(() => {
    return () => {
      if (isEmbed) {
        if (watchElapsedRef.current > 0) {
          syncProgress(watchElapsedRef.current, embedDurationRef.current);
        }
      } else if (videoRef.current) {
        syncProgress(videoRef.current.currentTime, videoRef.current.duration || totalKnownDuration);
      }
    };
  }, [isEmbed, syncProgress, totalKnownDuration]);


  useEffect(() => {
    if (!isEmbed) return;
    setWatchElapsed(initialTime);
    watchElapsedRef.current = initialTime;

    let tickCount = 0;
    const timer = setInterval(() => {
      tickCount += 1;
      if (hasExternalTimeRef.current) {

        if (tickCount % 5 === 0 && watchElapsedRef.current > 0) {
          syncProgress(watchElapsedRef.current, embedDurationRef.current);
        }
        return;
      }
      setWatchElapsed((prev) => {
        const next = prev + 1;
        watchElapsedRef.current = next;
        if (next % 5 === 0) {
          syncProgress(next, embedDurationRef.current);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isEmbed, initialTime, syncProgress, totalKnownDuration]);

  const hasSeekedInitial = useRef(false);
  useEffect(() => {
    hasSeekedInitial.current = false;
  }, [videoUrl]);

  const applyInitialTime = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      if (!hasSeekedInitial.current && initialTime > 0 && initialTime < videoRef.current.duration) {
        videoRef.current.currentTime = initialTime;
        setCurrentTime(initialTime);
        hasSeekedInitial.current = true;
      }
    }
  };


  useEffect(() => {
    if (isEmbed) return;
    const interval = setInterval(() => {
      if (videoRef.current && !videoRef.current.paused) {
        syncProgress(videoRef.current.currentTime, videoRef.current.duration);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [isEmbed, syncProgress]);


  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
      syncProgress(videoRef.current.currentTime, videoRef.current.duration);
    }
  };


  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };


  const seekRelative = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(
        Math.max(videoRef.current.currentTime + seconds, 0),
        duration
      );
    }
  };


  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const newTime = pos * duration;
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    syncProgress(newTime, duration);
  };


  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };


  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying || isEmbed) setShowControls(false);
    }, 3000);
  };


  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowLeft') {
        seekRelative(-10);
      } else if (e.code === 'ArrowRight') {
        seekRelative(10);
      } else if (e.code === 'KeyF') {
        toggleFullscreen();
      } else if (e.code === 'KeyM') {
        if (videoRef.current) {
          videoRef.current.muted = !isMuted;
          setIsMuted(!isMuted);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isMuted, duration]);

  const formatTime = (seconds: number) => {
    const s = Math.floor(seconds || 0);
    const h = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    if (h > 0) {
      return `${h}:${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center select-none"
    >

      <div
        className={`absolute top-0 left-0 right-0 z-50 flex items-center justify-between p-4 bg-gradient-to-b from-black/90 via-black/50 to-transparent transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-3 pointer-events-auto">
          <button
            onClick={async () => {
              if (videoRef.current) {
                await syncProgress(videoRef.current.currentTime, videoRef.current.duration);
              } else {
                await syncProgress(watchElapsedRef.current, embedDurationRef.current);
              }
              onBack();
            }}
            className="p-2.5 bg-black/70 hover:bg-[#E50914] text-white rounded-full transition-colors border border-white/10 shadow-lg"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <span className="text-white text-xs sm:text-sm font-bold tracking-wide drop-shadow-md bg-black/60 px-3 py-1.5 rounded-full border border-white/10 line-clamp-1 max-w-[200px] sm:max-w-md">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto relative" ref={episodesMenuRef}>

          {episodes && episodes.length > 0 && (
            <div className="relative">
              <button
                onClick={() => setIsEpisodesOpen(!isEpisodesOpen)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                  isEpisodesOpen
                    ? 'bg-[#E50914] text-white border-[#E50914] shadow-lg shadow-[#E50914]/30'
                    : 'bg-black/70 hover:bg-[#1A1A1A] text-white border-white/10'
                }`}
                title="Episodes"
              >
                <Tv className="w-3.5 h-3.5 text-[#E50914]" />
                <span className="hidden sm:inline">Episodes</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isEpisodesOpen ? 'rotate-180' : ''}`} />
              </button>

              {isEpisodesOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 sm:w-72 max-h-80 bg-[#121212] border border-[#2A2A2A] rounded-2xl shadow-2xl backdrop-blur-md overflow-y-auto z-50 p-1.5 space-y-1">
                  <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider font-bold text-neutral-400 border-b border-[#222222]">
                    Episodes ({episodes.length})
                  </div>
                  {episodes.map((ep) => {
                    const isCurrent = ep.id === episodeId;
                    return (
                      <button
                        key={ep.id}
                        onClick={() => {
                          setIsEpisodesOpen(false);
                          if (onPlayEpisode) {
                            if (videoRef.current) {
                              syncProgress(videoRef.current.currentTime, videoRef.current.duration);
                            }
                            onPlayEpisode(movieId, 0, ep.id);
                          }
                        }}
                        className={`w-full text-left p-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-all ${
                          isCurrent
                            ? 'bg-[#E50914] text-white font-bold shadow-md shadow-[#E50914]/20'
                            : 'text-neutral-300 hover:text-white hover:bg-[#1F1F1F]'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                              isCurrent ? 'bg-black/30 text-white' : 'bg-[#222222] text-[#E50914]'
                            }`}
                          >
                            E{ep.episode_number}
                          </span>
                          <span className="truncate">{ep.title}</span>
                        </div>
                        {isCurrent ? (
                          <Play className="w-3 h-3 fill-current flex-shrink-0" />
                        ) : (
                          <span className="text-[10px] text-neutral-500 font-mono flex-shrink-0">
                            {ep.duration_minutes}m
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <button
            onClick={toggleFullscreen}
            className="p-2.5 bg-black/70 hover:bg-[#E50914] text-white rounded-full transition-colors border border-white/10"
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>
        </div>
      </div>


      {isEmbed ? (

        <div className="relative w-full h-full">
          <iframe
            src={videoUrl}
            className="w-full h-full border-0 bg-black"
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            title={title}
          />
        </div>
      ) : (

        <div className="relative w-full h-full flex items-center justify-center">
          <video
            ref={videoRef}
            src={videoUrl}
            className="w-full h-full object-contain cursor-pointer"
            onClick={togglePlay}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={applyInitialTime}
            onCanPlay={applyInitialTime}
            onEnded={handleEnded}
            onPlay={() => setIsPlaying(true)}
            onPause={() => {
              setIsPlaying(false);
              if (videoRef.current) {
                syncProgress(videoRef.current.currentTime, videoRef.current.duration);
              }
            }}
            playsInline
          />


          {!isPlaying && (
            <button
              onClick={togglePlay}
              className="absolute z-20 w-20 h-20 bg-[#E50914]/90 hover:bg-[#E50914] text-white rounded-full flex items-center justify-center shadow-2xl transition-transform hover:scale-110 pointer-events-auto"
            >
              <Play className="w-10 h-10 fill-current translate-x-1" />
            </button>
          )}


          <div
            className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent pt-12 pb-6 px-8 transition-opacity duration-300 z-30 ${
              showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >

            <div
              onClick={handleSeek}
              className="group/seek relative w-full h-1.5 hover:h-2.5 bg-white/20 hover:bg-white/30 rounded-full cursor-pointer transition-all mb-4 pointer-events-auto"
            >
              <div
                className="absolute top-0 left-0 bottom-0 bg-[#E50914] rounded-full transition-all"
                style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-md opacity-0 group-hover/seek:opacity-100 transition-opacity"
                style={{ left: `${duration ? (currentTime / duration) * 100 : 0}%` }}
              />
            </div>


            <div className="flex items-center justify-between text-white pointer-events-auto">
              <div className="flex items-center gap-5">

                <button
                  onClick={togglePlay}
                  className="p-2 hover:text-[#E50914] transition-colors"
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current" />}
                </button>


                <button
                  onClick={() => seekRelative(-10)}
                  className="p-2 hover:text-[#E50914] transition-colors"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>


                <button
                  onClick={() => seekRelative(10)}
                  className="p-2 hover:text-[#E50914] transition-colors"
                  title="Forward 10s"
                >
                  <RotateCw className="w-5 h-5" />
                </button>


                <div className="flex items-center gap-2 group/volume">
                  <button
                    onClick={() => {
                      if (videoRef.current) {
                        videoRef.current.muted = !isMuted;
                        setIsMuted(!isMuted);
                      }
                    }}
                    className="p-2 hover:text-[#E50914] transition-colors"
                  >
                    {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setVolume(val);
                      setIsMuted(false);
                      if (videoRef.current) {
                        videoRef.current.volume = val;
                        videoRef.current.muted = false;
                      }
                    }}
                    className="w-16 accent-[#E50914] opacity-70 hover:opacity-100 cursor-pointer transition-opacity"
                  />
                </div>


                <div className="text-xs text-neutral-400 font-mono pl-2">
                  <span className="text-white font-semibold">{formatTime(currentTime)}</span> / {formatTime(duration)}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={toggleFullscreen}
                  className="p-2 hover:text-[#E50914] transition-colors"
                >
                  {isFullscreen ? <Minimize className="w-6 h-6" /> : <Maximize className="w-6 h-6" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
