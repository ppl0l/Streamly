import { Router } from 'express';
import {
  getMovies,
  getMovieById,
  getGenres,
  searchExternalMovies,
  getExternalMovie,
} from '../controllers/movie.controller.js';
import { getMovieReviews, addReview, reviewSchema } from '../controllers/review.controller.js';
import { optionalAuth, authenticateJWT } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';

const router = Router();

router.get('/genres', getGenres);
router.get('/external/search', searchExternalMovies);
router.get('/external/:kpId', getExternalMovie);
router.get('/', getMovies);
router.get('/:id', optionalAuth, getMovieById);


router.get('/:movieId/reviews', optionalAuth, getMovieReviews);
router.post('/:movieId/reviews', authenticateJWT, validate(reviewSchema), addReview);

export default router;
