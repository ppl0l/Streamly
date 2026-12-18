import { Router } from 'express';
import authRoutes from './auth.routes.js';
import movieRoutes from './movie.routes.js';
import listRoutes from './list.routes.js';
import historyRoutes from './history.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/movies', movieRoutes);
router.use('/lists', listRoutes);
router.use('/history', historyRoutes);

export default router;
