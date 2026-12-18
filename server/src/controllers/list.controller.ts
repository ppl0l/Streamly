import { Response } from 'express';
import { getDbPool } from '../database/db.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

export async function getFavorites(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

  const pool = await getDbPool();
  try {
    const [rows]: any = await pool.query(
      `SELECT m.*, uf.created_at as favorited_at, r.rating as user_rating
       FROM users_favorites uf
       JOIN movies m ON uf.movie_id = m.id
       LEFT JOIN reviews r ON r.movie_id = m.id AND r.user_id = uf.user_id
       WHERE uf.user_id = ?
       ORDER BY uf.created_at DESC`,
      [userId]
    );

    const movies = rows.map((r: any) => ({
      ...r,
      isFavorite: true,
      userRating: r.user_rating || null,
    }));

    return res.json({ success: true, count: movies.length, movies });
  } catch (err: any) {
    console.error('[Favorites get error]:', err);
    return res.status(500).json({ success: false, message: 'Error fetching favorites' });
  }
}

export async function toggleFavorite(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  const movieId = parseInt(req.params.movieId, 10);
  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });
  if (isNaN(movieId)) return res.status(400).json({ success: false, message: 'Invalid movie ID' });

  const pool = await getDbPool();
  try {
    const [existing]: any = await pool.query(
      'SELECT 1 FROM users_favorites WHERE user_id = ? AND movie_id = ?',
      [userId, movieId]
    );

    let isFavorite = false;
    if (existing.length > 0) {
      await pool.query('DELETE FROM users_favorites WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
      isFavorite = false;
    } else {
      await pool.query('INSERT INTO users_favorites (user_id, movie_id) VALUES (?, ?)', [userId, movieId]);
      isFavorite = true;
    }

    return res.json({
      success: true,
      isFavorite,
      message: isFavorite ? 'Added to favorites' : 'Removed from favorites',
    });
  } catch (err: any) {
    console.error('[Favorites toggle error]:', err);
    return res.status(500).json({ success: false, message: 'Error updating favorites' });
  }
}

export async function getWatchLater(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

  const pool = await getDbPool();
  try {
    const [rows]: any = await pool.query(
      `SELECT m.*, wl.created_at as added_at
       FROM watch_later wl
       JOIN movies m ON wl.movie_id = m.id
       WHERE wl.user_id = ?
       ORDER BY wl.created_at DESC`,
      [userId]
    );

    return res.json({ success: true, count: rows.length, movies: rows });
  } catch (err: any) {
    console.error('[WatchLater get error]:', err);
    return res.status(500).json({ success: false, message: 'Error fetching watch later list' });
  }
}

export async function toggleWatchLater(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  const movieId = parseInt(req.params.movieId, 10);
  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });
  if (isNaN(movieId)) return res.status(400).json({ success: false, message: 'Invalid movie ID' });

  const pool = await getDbPool();
  try {
    const [existing]: any = await pool.query(
      'SELECT 1 FROM watch_later WHERE user_id = ? AND movie_id = ?',
      [userId, movieId]
    );

    let isWatchLater = false;
    if (existing.length > 0) {
      await pool.query('DELETE FROM watch_later WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
      isWatchLater = false;
    } else {
      await pool.query('INSERT INTO watch_later (user_id, movie_id) VALUES (?, ?)', [userId, movieId]);
      isWatchLater = true;
    }

    return res.json({
      success: true,
      isWatchLater,
      message: isWatchLater ? 'Added to Watch Later' : 'Removed from Watch Later',
    });
  } catch (err: any) {
    console.error('[WatchLater toggle error]:', err);
    return res.status(500).json({ success: false, message: 'Error updating Watch Later list' });
  }
}

export async function getWatched(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

  const pool = await getDbPool();
  try {
    const [rows]: any = await pool.query(
      `SELECT m.*, uw.watched_at, r.rating as user_rating,
              (CASE WHEN uf.user_id IS NOT NULL THEN 1 ELSE 0 END) as is_favorite
       FROM users_watched uw
       JOIN movies m ON uw.movie_id = m.id
       LEFT JOIN reviews r ON r.movie_id = m.id AND r.user_id = uw.user_id
       LEFT JOIN users_favorites uf ON uf.movie_id = m.id AND uf.user_id = uw.user_id
       WHERE uw.user_id = ?
       ORDER BY uw.watched_at DESC`,
      [userId]
    );

    const movies = rows.map((r: any) => ({
      ...r,
      isFavorite: Boolean(r.is_favorite),
    }));

    return res.json({ success: true, count: movies.length, movies });
  } catch (err: any) {
    console.error('[Watched get error]:', err);
    return res.status(500).json({ success: false, message: 'Error fetching watched list' });
  }
}

export async function toggleWatched(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  const movieId = parseInt(req.params.movieId, 10);
  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });
  if (isNaN(movieId)) return res.status(400).json({ success: false, message: 'Invalid ID' });

  const pool = await getDbPool();
  try {
    const [existing]: any = await pool.query(
      'SELECT 1 FROM users_watched WHERE user_id = ? AND movie_id = ?',
      [userId, movieId]
    );

    let isWatched = false;
    if (existing.length > 0) {
      await pool.query('DELETE FROM users_watched WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
      isWatched = false;
    } else {
      await pool.query('INSERT INTO users_watched (user_id, movie_id) VALUES (?, ?)', [userId, movieId]);

      await pool.query('DELETE FROM watch_later WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
      await pool.query('DELETE FROM watch_history WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
      isWatched = true;
    }

    return res.json({
      success: true,
      isWatched,
      message: isWatched ? 'Marked as Watched' : 'Removed from Watched',
    });
  } catch (err: any) {
    console.error('[Watched toggle error]:', err);
    return res.status(500).json({ success: false, message: 'Error updating watched list' });
  }
}

export async function markAsWatched(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  const movieId = parseInt(req.params.movieId, 10);
  const rawHistoryId = req.body?.historyId ?? req.query?.historyId;
  const rawEpisodeId = req.body?.episodeId ?? req.query?.episodeId;
  const historyId = rawHistoryId ? parseInt(String(rawHistoryId), 10) : null;
  const episodeId = rawEpisodeId ? parseInt(String(rawEpisodeId), 10) : null;

  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });
  if (isNaN(movieId)) return res.status(400).json({ success: false, message: 'Invalid ID' });

  const pool = await getDbPool();
  try {
    const [existing]: any = await pool.query(
      'SELECT 1 FROM users_watched WHERE user_id = ? AND movie_id = ?',
      [userId, movieId]
    );

    if (existing.length === 0) {
      await pool.query('INSERT INTO users_watched (user_id, movie_id) VALUES (?, ?)', [userId, movieId]);
    }


    await pool.query('DELETE FROM watch_later WHERE user_id = ? AND movie_id = ?', [userId, movieId]);


    if (historyId && !isNaN(historyId)) {
      await pool.query('DELETE FROM watch_history WHERE user_id = ? AND id = ?', [userId, historyId]);
    } else if (episodeId && !isNaN(episodeId)) {
      await pool.query('DELETE FROM watch_history WHERE user_id = ? AND movie_id = ? AND episode_id = ?', [
        userId,
        movieId,
        episodeId,
      ]);
    } else {
      await pool.query('DELETE FROM watch_history WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
    }

    return res.json({
      success: true,
      isWatched: true,
      message: 'Saved to Watched',
    });
  } catch (err: any) {
    console.error('[MarkAsWatched error]:', err);
    return res.status(500).json({ success: false, message: 'Error marking movie as watched' });
  }
}
