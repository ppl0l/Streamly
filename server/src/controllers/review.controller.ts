import { Request, Response } from 'express';
import { z } from 'zod';
import { getDbPool } from '../database/db.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(10, 'Rating must be between 1 and 10'),
  text: z.string().max(2000, 'Review is too long').optional().default(''),
});

export async function getMovieReviews(req: Request, res: Response) {
  const movieId = parseInt(req.params.movieId, 10);
  const userId = (req as AuthRequest).user?.id || 0;
  if (isNaN(movieId)) return res.status(400).json({ success: false, message: 'Invalid movie ID' });

  const pool = await getDbPool();
  try {
    const [reviews]: any = await pool.query(
      `SELECT r.id, r.movie_id, r.user_id, r.rating, r.text, r.created_at, u.username,
              (CASE WHEN r.user_id = ? THEN 1 ELSE 0 END) as is_own
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.movie_id = ?
       ORDER BY (CASE WHEN r.user_id = ? THEN 0 ELSE 1 END) ASC, r.created_at DESC`,
      [userId, movieId, userId]
    );

    const [stats]: any = await pool.query(
      `SELECT AVG(rating) as avg_rating, COUNT(*) as total_reviews
       FROM reviews
       WHERE movie_id = ?`,
      [movieId]
    );

    const avgRating = stats[0].avg_rating ? parseFloat(stats[0].avg_rating).toFixed(1) : null;

    return res.json({
      success: true,
      reviews,
      stats: {
        averageRating: avgRating ? parseFloat(avgRating) : 0,
        totalReviews: stats[0].total_reviews || 0,
      },
    });
  } catch (err: any) {
    console.error('[Reviews getMovieReviews error]:', err);
    return res.status(500).json({ success: false, message: 'Error fetching reviews' });
  }
}

export async function addReview(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  const movieId = parseInt(req.params.movieId, 10);
  const { rating, text = '' } = req.body;

  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });
  if (isNaN(movieId)) return res.status(400).json({ success: false, message: 'Invalid movie ID' });
  if (typeof rating !== 'number' || rating < 1 || rating > 10) {
    return res.status(400).json({ success: false, message: 'Rating must be between 1 and 10' });
  }

  const pool = await getDbPool();
  try {

    const [existing]: any = await pool.query(
      'SELECT id FROM reviews WHERE user_id = ? AND movie_id = ? LIMIT 1',
      [userId, movieId]
    );

    if (existing.length > 0) {
      await pool.query(
        'UPDATE reviews SET rating = ?, text = ?, created_at = NOW() WHERE id = ?',
        [rating, text, existing[0].id]
      );
    } else {
      await pool.query(
        'INSERT INTO reviews (movie_id, user_id, rating, text) VALUES (?, ?, ?, ?)',
        [movieId, userId, rating, text]
      );
    }


    await pool.query(
      'INSERT IGNORE INTO users_watched (user_id, movie_id) VALUES (?, ?)',
      [userId, movieId]
    );


    await pool.query(
      'DELETE FROM watch_history WHERE user_id = ? AND movie_id = ?',
      [userId, movieId]
    );
    await pool.query(
      'DELETE FROM watch_later WHERE user_id = ? AND movie_id = ?',
      [userId, movieId]
    );


    const [stats]: any = await pool.query(
      'SELECT AVG(rating) as avg_rating FROM reviews WHERE movie_id = ?',
      [movieId]
    );
    const newAvg = stats[0].avg_rating ? parseFloat(parseFloat(stats[0].avg_rating).toFixed(1)) : rating;

    await pool.query('UPDATE movies SET rating = ? WHERE id = ?', [newAvg, movieId]);

    return res.status(201).json({
      success: true,
      message: 'Review saved successfully',
      newAverageRating: newAvg,
    });
  } catch (err: any) {
    console.error('[Reviews addReview error]:', err);
    return res.status(500).json({ success: false, message: 'Error saving review' });
  }
}
