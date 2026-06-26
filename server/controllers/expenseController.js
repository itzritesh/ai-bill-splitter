import Expense from '../models/Expense.js';
import Group from '../models/Group.js';
import Settlement from '../models/Settlement.js';
import { calculateOptimizedSettlements } from '../utils/settlement.js';

// Helper to compute participant split amounts based on split type
const computeParticipantSplits = (totalAmount, splitType, participants, items) => {
  if (splitType === 'equal') {
    const share = totalAmount / participants.length;
    return participants.map(p => ({
      user: p.user,
      amount: Math.round(share * 100) / 100,
      percentage: Math.round((100 / participants.length) * 100) / 100
    }));
  }

  if (splitType === 'percentage') {
    let pctSum = 0;
    const computed = participants.map(p => {
      pctSum += parseFloat(p.percentage || 0);
      return {
        user: p.user,
        percentage: parseFloat(p.percentage || 0),
        amount: Math.round((parseFloat(p.percentage || 0) / 100) * totalAmount * 100) / 100
      };
    });

    if (Math.abs(pctSum - 100) > 0.1) {
      throw new Error('Total percentage must equal 100%');
    }
    return computed;
  }

  if (splitType === 'custom') {
    let amtSum = 0;
    const computed = participants.map(p => {
      amtSum += parseFloat(p.amount || 0);
      return {
        user: p.user,
        amount: parseFloat(p.amount || 0),
        percentage: Math.round((parseFloat(p.amount || 0) / totalAmount) * 100 * 100) / 100
      };
    });

    if (Math.abs(amtSum - totalAmount) > 0.05) {
      throw new Error(`Total split amounts (${amtSum}) must equal the expense total (${totalAmount})`);
    }
    return computed;
  }

  if (splitType === 'item') {
    // Check if we have items
    if (!items || items.length === 0) {
      throw new Error('Itemized split requires a list of items');
    }

    // Build map of user amounts
    const userTotals = {};
    let computedTotal = 0;

    items.forEach(item => {
      const price = parseFloat(item.price || 0);
      computedTotal += price;
      
      const assignCount = item.assignedTo ? item.assignedTo.length : 0;
      if (assignCount === 0) {
        throw new Error(`Item "${item.name}" must be assigned to at least one group member`);
      }

      const splitPrice = price / assignCount;
      item.assignedTo.forEach(userId => {
        userTotals[userId] = (userTotals[userId] || 0) + splitPrice;
      });
    });

    // Match database model schema (participants)
    const computed = Object.entries(userTotals).map(([userId, amt]) => ({
      user: userId,
      amount: Math.round(amt * 100) / 100,
      percentage: Math.round((amt / computedTotal) * 100 * 100) / 100
    }));

    return {
      computedParticipants: computed,
      computedTotal: Math.round(computedTotal * 100) / 100
    };
  }

  return participants;
};

// Helper to recalculate and update settlement collections for a group
const triggerSettlementUpdate = async (groupId) => {
  try {
    const group = await Group.findById(groupId);
    if (!group) return;

    const expenses = await Expense.find({ group: groupId });
    const optimized = calculateOptimizedSettlements(group.members, expenses);

    // Update or Create Settlement doc
    let settlement = await Settlement.findOne({ group: groupId });
    if (!settlement) {
      settlement = new Settlement({ group: groupId, transactions: [] });
    }

    // Map new transactions, keeping status of already settled items if possible,
    // or replacing them completely since settlements represent the aggregate net state.
    // Usually, calculating net optimization gives a clean sheet.
    settlement.transactions = optimized.map(tx => ({
      from: tx.from,
      to: tx.to,
      amount: tx.amount,
      status: 'pending' // Defaults to pending
    }));

    await settlement.save();
  } catch (error) {
    console.error('Failed to trigger settlement update:', error.message);
  }
};

// @desc    Create new expense
// @route   POST /api/expenses
// @access  Private
export const createExpense = async (req, res) => {
  const { title, description, amount, paidBy, date, category, receiptUrl, group, splitType, participants, items } = req.body;

  try {
    const groupExists = await Group.findById(group);
    if (!groupExists) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    let finalAmount = parseFloat(amount || 0);
    let finalParticipants = [];

    // Run custom calculation based on split type
    if (splitType === 'item') {
      const result = computeParticipantSplits(finalAmount, splitType, participants, items);
      finalParticipants = result.computedParticipants;
      finalAmount = result.computedTotal;
    } else {
      finalParticipants = computeParticipantSplits(finalAmount, splitType, participants, items);
    }

    const expense = await Expense.create({
      title,
      description,
      amount: finalAmount,
      paidBy: paidBy || req.user._id,
      date: date || new Date(),
      category: category || 'Other',
      receiptUrl,
      group,
      splitType,
      participants: finalParticipants,
      items: splitType === 'item' ? items : []
    });

    // Refresh Group Settlement optimization
    await triggerSettlementUpdate(group);

    const populated = await Expense.findById(expense._id)
      .populate('paidBy', 'name email avatar')
      .populate('participants.user', 'name email avatar');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get expenses (filter by group)
// @route   GET /api/expenses
// @access  Private
export const getExpenses = async (req, res) => {
  const { groupId } = req.query;

  try {
    const filter = {};
    if (groupId) {
      filter.group = groupId;
    }

    const expenses = await Expense.find(filter)
      .populate('paidBy', 'name email avatar')
      .populate('participants.user', 'name email avatar')
      .sort({ date: -1 });

    res.json({ success: true, data: expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update expense details
// @route   PUT /api/expenses/:id
// @access  Private
export const updateExpense = async (req, res) => {
  const { title, description, amount, paidBy, date, category, receiptUrl, splitType, participants, items } = req.body;

  try {
    let expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    let finalAmount = parseFloat(amount || expense.amount);
    let finalParticipants = participants || expense.participants;
    let finalItems = items || expense.items;
    let finalSplitType = splitType || expense.splitType;

    if (splitType || amount || participants || items) {
      if (finalSplitType === 'item') {
        const result = computeParticipantSplits(finalAmount, finalSplitType, finalParticipants, finalItems);
        finalParticipants = result.computedParticipants;
        finalAmount = result.computedTotal;
      } else {
        finalParticipants = computeParticipantSplits(finalAmount, finalSplitType, finalParticipants, finalItems);
      }
    }

    expense.title = title || expense.title;
    expense.description = description || expense.description;
    expense.amount = finalAmount;
    expense.paidBy = paidBy || expense.paidBy;
    expense.date = date || expense.date;
    expense.category = category || expense.category;
    expense.receiptUrl = receiptUrl || expense.receiptUrl;
    expense.splitType = finalSplitType;
    expense.participants = finalParticipants;
    expense.items = finalSplitType === 'item' ? finalItems : [];

    const updated = await expense.save();

    // Refresh Group Settlement optimization
    await triggerSettlementUpdate(expense.group);

    const populated = await Expense.findById(updated._id)
      .populate('paidBy', 'name email avatar')
      .populate('participants.user', 'name email avatar');

    res.json({ success: true, data: populated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete expense
// @route   DELETE /api/expenses/:id
// @access  Private
export const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    const groupId = expense.group;

    await Expense.findByIdAndDelete(req.params.id);

    // Refresh Group Settlement optimization
    await triggerSettlementUpdate(groupId);

    res.json({ success: true, message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
