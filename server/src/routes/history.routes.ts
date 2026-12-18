import { Router } from 'express';
import {
  getHistory,
  getContinueWatching,
  updateProgress,
  removeFromContinueWatching,
} from '../controllers/history.controller.js';
import { authenticateJWT } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticateJWT);

router.get('/', getHistory);
router.get('/continue', getContinueWatching);
router.put('/', updateProgress);
router.delete('/:movieId', removeFromContinueWatching);
router.delete('/continue/:movieId', removeFromContinueWatching);

export default router;
