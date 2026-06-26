import express from 'express';
import { getGroupAnalytics } from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // Secure all analytics routes

router.get('/:groupId', getGroupAnalytics);

export default router;
