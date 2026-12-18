import { Router } from 'express';
import {
  getFavorites,
  toggleFavorite,
  getWatchLater,
  toggleWatchLater,
  getWatched,
  toggleWatched,
  markAsWatched,
} from '../controllers/list.controller.js';
import { authenticateJWT } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticateJWT);

router.get('/favorites', getFavorites);
router.post('/favorites/:movieId', toggleFavorite);

router.get('/watch-later', getWatchLater);
router.post('/watch-later/:movieId', toggleWatchLater);

router.get('/watched', getWatched);
router.post('/watched/:movieId', toggleWatched);
router.post('/watched/:movieId/add', markAsWatched);

export default router;
