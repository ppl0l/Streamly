import { Response } from 'express';
import { getDbPool } from '../database/db.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

export async function getHistory(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

  const pool = await getDbPool();
  try {
    const [rows]: any = await pool.query(
      `SELECT
        wh.id as history_id, wh.progress_seconds, wh.duration_seconds, wh.updated_at,
        m.id as movie_id, m.title, m.original_title, m.poster_url, m.backdrop_url,
        m.type, m.trailer_url, m.video_url, m.rating,
        e.id as episode_id, e.season_number, e.episode_number, e.title as episode_title
       FROM watch_history wh
       JOIN movies m ON wh.movie_id = m.id
       LEFT JOIN episodes e ON wh.episode_id = e.id
       WHERE wh.user_id = ?
       ORDER BY wh.updated_at DESC`,
      [userId]
    );

    return res.json({ success: true, count: rows.length, history: rows });
  } catch (err: any) {
    console.error('[History getHistory error]:', err);
    return res.status(500).json({ success: false, message: 'Error fetching watch history' });
  }
}

export async function getContinueWatching(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

  const pool = await getDbPool();
  try {
    const [rows]: any = await pool.query(
      `SELECT
        wh.id as history_id, wh.progress_seconds,
        COALESCE(NULLIF(wh.duration_seconds, 0), e.duration_minutes * 60, m.duration_minutes * 60, 7200) as duration_seconds,
        wh.updated_at,
        m.id as movie_id, m.title, m.original_title, m.description, m.poster_url,
        m.backdrop_url, m.type, m.trailer_url, m.video_url, m.rating,
        COALESCE(e.id, first_ep.id) as episode_id,
        COALESCE(e.season_number, first_ep.season_number, 1) as season_number,
        COALESCE(e.episode_number, first_ep.episode_number, 1) as episode_number,
        COALESCE(e.title, first_ep.title) as episode_title
       FROM watch_history wh
       JOIN movies m ON wh.movie_id = m.id
       LEFT JOIN episodes e ON wh.episode_id = e.id
       LEFT JOIN episodes first_ep ON (m.type = 'series' AND first_ep.movie_id = m.id AND first_ep.episode_number = 1)
       WHERE wh.user_id = ?
         AND wh.progress_seconds > 0
         AND wh.progress_seconds < (
           COALESCE(NULLIF(e.duration_minutes, 0), NULLIF(m.duration_minutes, 0), 120) * 60 * 0.90
         )
         AND (m.type != 'movie' OR m.id NOT IN (SELECT movie_id FROM users_watched WHERE user_id = ?))
       ORDER BY wh.updated_at DESC`,
      [userId, userId]
    );

    return res.json({
      success: true,
      count: rows.length,
      item: rows.length > 0 ? rows[0] : null,
      items: rows,
    });
  } catch (err: any) {
    console.error('[History getContinueWatching error]:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function updateProgress(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

  const { movieId, episodeId = null, progressSeconds, durationSeconds } = req.body;

  if (!movieId || typeof progressSeconds !== 'number') {
    return res.status(400).json({ success: false, message: 'movieId and progressSeconds are required' });
  }

  const pool = await getDbPool();
  try {

    const [movieRows]: any = await pool.query('SELECT duration_minutes, type FROM movies WHERE id = ? LIMIT 1', [movieId]);
    let targetDuration = 7200;
    if (movieRows.length > 0 && movieRows[0].duration_minutes > 0) {
      targetDuration = movieRows[0].duration_minutes * 60;
    }

    if (episodeId) {
      const [epRows]: any = await pool.query('SELECT duration_minutes FROM episodes WHERE id = ? LIMIT 1', [episodeId]);
      if (epRows.length > 0 && epRows[0].duration_minutes > 0) {
        targetDuration = epRows[0].duration_minutes * 60;
      }
    }

    const finalDuration = durationSeconds > 0 ? durationSeconds : targetDuration;


    const isCompleted = progressSeconds >= finalDuration - 30 || progressSeconds >= finalDuration * 0.90;
    if (isCompleted) {
      if (episodeId) {
        await pool.query('DELETE FROM watch_history WHERE user_id = ? AND movie_id = ? AND episode_id = ?', [
          userId,
          movieId,
          episodeId,
        ]);
      } else {
        await pool.query('DELETE FROM watch_history WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
      }
      await pool.query('INSERT IGNORE INTO users_watched (user_id, movie_id) VALUES (?, ?)', [userId, movieId]);
      await pool.query('DELETE FROM watch_later WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
      return res.json({ success: true, message: 'Completed and marked as watched' });
    }


    await pool.query(
      `INSERT INTO watch_history (user_id, movie_id, episode_id, progress_seconds, duration_seconds, updated_at)
       VALUES (?, ?, ?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE
         progress_seconds = VALUES(progress_seconds),
         duration_seconds = VALUES(duration_seconds),
         updated_at = NOW()`,
      [userId, movieId, episodeId, Math.floor(progressSeconds), Math.floor(finalDuration)]
    );

    return res.json({ success: true, message: 'Progress saved' });
  } catch (err: any) {
    console.error('[History updateProgress error]:', err);
    return res.status(500).json({ success: false, message: 'Error saving progress' });
  }
}

export async function removeFromContinueWatching(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  const movieId = parseInt(req.params.movieId, 10);
  const historyId = req.query.historyId ? parseInt(String(req.query.historyId), 10) : null;
  const episodeId = req.query.episodeId ? parseInt(String(req.query.episodeId), 10) : null;

  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });
  if (isNaN(movieId)) return res.status(400).json({ success: false, message: 'Invalid movie ID' });

  const pool = await getDbPool();
  try {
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
    return res.json({ success: true, message: 'Removed from continue watching' });
  } catch (err: any) {
    console.error('[History removeFromContinueWatching error]:', err);
    return res.status(500).json({ success: false, message: 'Error removing from continue watching' });
  }
}
