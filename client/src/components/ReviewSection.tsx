import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, Send } from 'lucide-react';
import { Review } from '../types/index.js';
import { apiClient } from '../api/client.js';
import { useAuth } from '../context/AuthContext.js';

interface ReviewSectionProps {
  movieId: number;
  onRatingUpdated?: (newAvg: number) => void;
  onOpenAuth: () => void;
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({ movieId, onRatingUpdated, onOpenAuth }) => {
  const { user, isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState<number>(0);
  const [rating, setRating] = useState<number>(10);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [hasRated, setHasRated] = useState<boolean>(false);

  const fetchReviews = async () => {
    try {
      const data = await apiClient.getReviews(movieId);
      setReviews(data.reviews);
      setAverageRating(data.stats.averageRating);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [movieId]);

  const submitRating = async (score: number, textContent = '') => {
    if (!isAuthenticated) return onOpenAuth();

    setIsSubmitting(true);
    try {
      const res = await apiClient.addReview(movieId, { rating: score, text: textContent });
      setHasRated(true);
      fetchReviews();
      if (onRatingUpdated) {
        onRatingUpdated(res.newAverageRating);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) return onOpenAuth();
    await submitRating(rating, comment.trim());
    setComment('');
  };

  return (
    <div className="bg-[#141414] border border-[#222222] rounded-3xl p-6 sm:p-8 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-[#222222]">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#E50914]" />
          <span className="font-bold text-sm text-white">{reviews.length}</span>
        </div>

        <div className="flex items-center gap-1.5 bg-black/60 px-3 py-1 rounded-full border border-white/10 font-bold text-sm text-white">
          <Star className="w-4 h-4 fill-[#E50914] text-[#E50914]" />
          <span>{averageRating ? averageRating.toFixed(1) : '—'}</span>
        </div>
      </div>


      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                const isActive = (hoverRating || rating) >= num;
                const isSelected = rating === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onMouseEnter={() => setHoverRating(num)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => {
                      setRating(num);
                    }}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-[#E50914] text-white scale-110 shadow-lg shadow-[#E50914]/30'
                        : isActive
                        ? 'bg-[#E50914]/40 text-white'
                        : 'bg-[#1F1F1F] text-neutral-400 hover:text-white'
                    }`}
                    title={`Rate ${num}/10`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => submitRating(rating, comment.trim())}
              className="bg-[#1A1A1A] hover:bg-[#E50914] border border-[#2A2A2A] hover:border-[#E50914] text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-all shadow-md ml-auto sm:ml-2"
            >
              {isSubmitting ? '...' : hasRated ? `Rated ${rating}/10 ✓` : `Rate ${rating}/10`}
            </button>
          </div>

          <div className="relative">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write an optional review..."
              rows={2}
              className="w-full bg-[#1A1A1A] border border-[#262626] focus:border-[#E50914] rounded-2xl p-4 pr-14 text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors resize-none"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="absolute right-3.5 bottom-3.5 bg-[#E50914] hover:bg-[#b80710] disabled:opacity-50 text-white p-2.5 rounded-xl transition-all shadow-md shadow-[#E50914]/20"
              title="Submit Review"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      ) : (
        <div className="text-center py-2">
          <button
            onClick={onOpenAuth}
            className="text-xs text-neutral-400 hover:text-white transition-colors"
          >
            Sign in to rate or review
          </button>
        </div>
      )}


      <div className="space-y-3 pt-2">
        {reviews.length === 0 ? (
          <div className="text-center py-6 text-neutral-500 text-xs">
            No ratings or reviews yet. Be the first!
          </div>
        ) : (
          [...reviews]
            .sort((a, b) => {
              const aOwn = (a.user_id === user?.id || Boolean(a.is_own)) ? 1 : 0;
              const bOwn = (b.user_id === user?.id || Boolean(b.is_own)) ? 1 : 0;
              return bOwn - aOwn;
            })
            .map((rev) => {
              const isOwn = rev.user_id === user?.id || Boolean(rev.is_own);
              return (
                <div
                  key={rev.id}
                  className={`rounded-2xl p-4 transition-all ${
                    isOwn
                      ? 'bg-[#1C1415] border border-[#E50914]/50 shadow-md shadow-[#E50914]/10'
                      : 'bg-[#1A1A1A] border border-[#222222]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${
                          isOwn ? 'bg-[#E50914]' : 'bg-[#262626]'
                        }`}
                      >
                        {rev.username ? rev.username.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <span className="text-xs font-bold text-white">{rev.username}</span>

                      {isOwn && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E50914] bg-[#E50914]/15 border border-[#E50914]/30 px-2 py-0.5 rounded-full ml-1">
                          You (Pinned)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-xs font-bold text-white">
                      <Star className="w-3.5 h-3.5 fill-[#E50914] text-[#E50914]" />
                      <span>{rev.rating}/10</span>
                    </div>
                  </div>

                  {rev.text && rev.text.trim() ? (
                    <p className="text-xs text-neutral-300 leading-relaxed pl-8">
                      {rev.text}
                    </p>
                  ) : (
                    <p className="text-xs text-neutral-400 italic pl-8">
                      Rated {rev.rating}/10
                    </p>
                  )}
                </div>
              );
            })
        )}
      </div>
    </div>
  );
};
