import express from 'express';
import { getSettlementByGroupId, settleTransaction } from '../controllers/settlementController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // Secure all settlement routes

router.get('/:groupId', getSettlementByGroupId);
router.post('/:groupId/pay', settleTransaction);

export default router;
