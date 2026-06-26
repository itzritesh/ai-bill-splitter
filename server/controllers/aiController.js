import { performOCR } from '../config/vision.js';
import { parseReceiptWithClaude, getClaudeBudgetRecommendations } from '../config/claude.js';
import { analyzeBudgetLocally } from '../utils/budgetAnalysis.js';
import { detectUnusualSpending } from '../utils/unusualAlert.js';
import Expense from '../models/Expense.js';
import Group from '../models/Group.js';
import path from 'path';

// @desc    Upload receipt, extract text via OCR, parse with Claude
// @route   POST /api/ai/receipt
// @access  Private
export const processReceipt = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload a receipt file (Image/PDF)' });
  }

  try {
    const filePath = req.file.path;
    console.log(`Processing uploaded receipt at: ${filePath}`);

    // Step 1: Perform OCR (Vision with Tesseract fallback)
    const ocrText = await performOCR(filePath);
    
    if (!ocrText || ocrText.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Could not extract text from receipt. Please make sure the image is clear.'
      });
    }

    console.log('Successfully completed OCR. Commencing Claude structured parsing...');

    // Step 2: Parse raw text into JSON with Claude (or heuristic fallback)
    const structuredData = await parseReceiptWithClaude(ocrText);

    // Add path to let frontend know where receipt is stored
    // Standardize path separator to forward slashes for cross-platform ease
    const clientPath = `/uploads/${path.basename(filePath)}`;

    res.json({
      success: true,
      data: {
        ...structuredData,
        receiptUrl: clientPath,
      }
    });
  } catch (error) {
    console.error('Receipt AI processing error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Analyze group spending with AI for budgeting recommendations & alerts
// @route   POST /api/ai/analyze
// @access  Private
export const analyzeGroupSpending = async (req, res) => {
  const { groupId } = req.body;

  if (!groupId) {
    return res.status(400).json({ success: false, message: 'Group ID is required' });
  }

  try {
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const expenses = await Expense.find({ group: groupId }).populate('paidBy', 'name');
    const realExpenses = expenses.filter(e => !e.isSettlement);

    // Get unusual spending alerts (Rule-based checker)
    const alerts = detectUnusualSpending(realExpenses);

    // Get Claude Recommendations
    let budgetRecommendation = await getClaudeBudgetRecommendations(realExpenses);

    // Fallback to local analyzer if Claude is disabled/failed
    if (!budgetRecommendation) {
      console.log('Falling back to local heuristic analysis for budget metrics');
      budgetRecommendation = analyzeBudgetLocally(realExpenses);
    }

    res.json({
      success: true,
      data: {
        budget: budgetRecommendation,
        alerts
      }
    });
  } catch (error) {
    console.error('AI Group analysis error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};
