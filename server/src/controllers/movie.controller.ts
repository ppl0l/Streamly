import { Request, Response } from 'express';
import { getDbPool } from '../database/db.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

export async function getMovies(req: Request, res: Response) {
  const pool = await getDbPool();
  const { genre, search, type, year, sort = 'rating_desc' } = req.query;

  try {
    let query = `
      SELECT
        m.id, m.kinopoisk_id, m.imdb_id, m.title, m.original_title, m.description, m.year,
        m.duration_minutes, m.type, m.poster_url, m.backdrop_url,
        m.video_url, m.trailer_url, m.rating, m.created_at,
        GROUP_CONCAT(DISTINCT g.name SEPARATOR ', ') AS genre_names,
        GROUP_CONCAT(DISTINCT g.slug SEPARATOR ', ') AS genre_slugs
      FROM movies m
      LEFT JOIN movie_genres mg ON m.id = mg.movie_id
      LEFT JOIN genres g ON mg.genre_id = g.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (genre && genre !== 'all') {
      query += ` AND m.id IN (
        SELECT mg2.movie_id FROM movie_genres mg2
        JOIN genres g2 ON mg2.genre_id = g2.id
        WHERE g2.slug = ?
      )`;
      params.push(genre);
    }

    if (type && type !== 'all') {
      query += ' AND m.type = ?';
      params.push(type);
    }

    if (year) {
      query += ' AND m.year = ?';
      params.push(Number(year));
    }

    if (search) {
      query += ' AND (m.title LIKE ? OR m.original_title LIKE ? OR m.description LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    query += ' GROUP BY m.id';


    switch (sort) {
      case 'year_desc':
        query += ' ORDER BY m.year DESC';
        break;
      case 'year_asc':
        query += ' ORDER BY m.year ASC';
        break;
      case 'title_asc':
        query += ' ORDER BY m.title ASC';
        break;
      case 'rating_desc':
      default:
        query += ' ORDER BY m.rating DESC';
        break;
    }

    const [rows]: any = await pool.query(query, params);

    const movies = rows.map((r: any) => ({
      ...r,
      genres: r.genre_names ? r.genre_names.split(', ').map((name: string, i: number) => ({
        name,
        slug: r.genre_slugs ? r.genre_slugs.split(', ')[i] : ''
      })) : [],
    }));

    return res.json({ success: true, count: movies.length, movies });
  } catch (err: any) {
    console.error('[Movie getMovies error]:', err);
    return res.status(500).json({ success: false, message: 'Error fetching movie catalog' });
  }
}

export async function getMovieById(req: AuthRequest, res: Response) {
  const movieId = parseInt(req.params.id, 10);
  const userId = req.user?.id;
  const pool = await getDbPool();

  if (isNaN(movieId)) {
    return res.status(400).json({ success: false, message: 'Invalid movie ID' });
  }

  try {
    const [movieRows]: any = await pool.query(
      `SELECT m.* FROM movies m WHERE m.id = ? LIMIT 1`,
      [movieId]
    );

    if (movieRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Movie not found' });
    }

    const movie = movieRows[0];


    const [genreRows]: any = await pool.query(
      `SELECT g.id, g.name, g.slug, g.icon
       FROM genres g
       JOIN movie_genres mg ON g.id = mg.genre_id
       WHERE mg.movie_id = ?`,
      [movieId]
    );
    movie.genres = genreRows;


    if (movie.type === 'series') {
      const [episodeRows]: any = await pool.query(
        `SELECT id, movie_id, season_number, episode_number, title, duration_minutes, video_url
         FROM episodes
         WHERE movie_id = ?
         ORDER BY season_number ASC, episode_number ASC`,
        [movieId]
      );
      movie.episodes = episodeRows;
    }


    movie.isFavorite = false;
    movie.isWatchLater = false;
    movie.isWatched = false;
    movie.watchHistory = null;
    movie.userRating = null;

    if (userId) {
      const [favRows]: any = await pool.query(
        'SELECT 1 FROM users_favorites WHERE user_id = ? AND movie_id = ?',
        [userId, movieId]
      );
      movie.isFavorite = favRows.length > 0;

      const [laterRows]: any = await pool.query(
        'SELECT 1 FROM watch_later WHERE user_id = ? AND movie_id = ?',
        [userId, movieId]
      );
      movie.isWatchLater = laterRows.length > 0;

      const [watchedRows]: any = await pool.query(
        'SELECT 1 FROM users_watched WHERE user_id = ? AND movie_id = ?',
        [userId, movieId]
      );
      movie.isWatched = watchedRows.length > 0;

      const [historyRows]: any = await pool.query(
        `SELECT id, episode_id, progress_seconds, duration_seconds, updated_at
         FROM watch_history
         WHERE user_id = ? AND movie_id = ?
         ORDER BY updated_at DESC LIMIT 1`,
        [userId, movieId]
      );
      if (historyRows.length > 0) {
        movie.watchHistory = historyRows[0];
      }

      const [userReviewRows]: any = await pool.query(
        'SELECT rating, text FROM reviews WHERE user_id = ? AND movie_id = ? LIMIT 1',
        [userId, movieId]
      );
      if (userReviewRows.length > 0) {
        movie.userRating = userReviewRows[0].rating;
        movie.userReview = userReviewRows[0].text;
      }
    }

    return res.json({ success: true, movie });
  } catch (err: any) {
    console.error('[Movie getMovieById error]:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function getGenres(req: Request, res: Response) {
  const pool = await getDbPool();
  try {
    const [rows]: any = await pool.query('SELECT id, name, slug, icon FROM genres ORDER BY id ASC');
    return res.json({ success: true, genres: rows });
  } catch (err: any) {
    console.error('[Movie getGenres error]:', err);
    return res.status(500).json({ success: false, message: 'Error fetching genres' });
  }
}


export async function searchExternalMovies(req: Request, res: Response) {
  const query = req.query.query as string;
  if (!query) {
    return res.status(400).json({ success: false, message: 'Query parameter is required' });
  }

  try {
    const { PoiskKinoService } = await import('../services/poiskkino.service.js');
    const data = await PoiskKinoService.searchMovies(query);
    return res.json({ success: true, data });
  } catch (err: any) {
    console.error('[searchExternalMovies error]:', err);
    return res.status(500).json({ success: false, message: 'Failed to search external movies' });
  }
}


export async function getExternalMovie(req: Request, res: Response) {
  const kpId = parseInt(req.params.kpId, 10);
  if (isNaN(kpId)) {
    return res.status(400).json({ success: false, message: 'Invalid Kinopoisk ID' });
  }

  try {
    const { PoiskKinoService } = await import('../services/poiskkino.service.js');
    const data = await PoiskKinoService.getMovieById(kpId);
    return res.json({ success: true, data });
  } catch (err: any) {
    console.error('[getExternalMovie error]:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch external movie' });
  }
}
