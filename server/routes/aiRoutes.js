import express from 'express';
import { processReceipt, analyzeGroupSpending } from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.use(protect); // Secure AI endpoints

// Accept single file upload with field name 'receipt'
router.post('/receipt', upload.single('receipt'), processReceipt);
router.post('/analyze', analyzeGroupSpending);

export default router;
