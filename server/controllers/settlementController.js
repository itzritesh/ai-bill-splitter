import Group from '../models/Group.js';
import Expense from '../models/Expense.js';
import Settlement from '../models/Settlement.js';
import User from '../models/User.js';
import { calculateOptimizedSettlements } from '../utils/settlement.js';

// @desc    Get current optimized settlements for a group
// @route   GET /api/settlement/:groupId
// @access  Private
export const getSettlementByGroupId = async (req, res) => {
  const { groupId } = req.params;

  try {
    const group = await Group.findById(groupId).populate('members', 'name email avatar');
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const expenses = await Expense.find({ group: groupId });
    
    // Dynamically calculate optimized transactions
    const rawTransactions = calculateOptimizedSettlements(group.members, expenses);

    // Populate transaction user details
    const transactions = await Promise.all(
      rawTransactions.map(async (tx) => {
        const fromUser = await User.findById(tx.from).select('name email avatar');
        const toUser = await User.findById(tx.to).select('name email avatar');
        return {
          from: fromUser,
          to: toUser,
          amount: tx.amount,
          status: tx.status,
        };
      })
    );

    res.json({
      success: true,
      data: {
        groupId,
        currency: group.currency,
        transactions,
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Record a payment / settle debt between members
// @route   POST /api/settlement/:groupId/pay
// @access  Private
export const settleTransaction = async (req, res) => {
  const { groupId } = req.params;
  const { fromUserId, toUserId, amount, paymentMethod } = req.body;

  try {
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const fromUser = await User.findById(fromUserId);
    const toUser = await User.findById(toUserId);

    if (!fromUser || !toUser) {
      return res.status(404).json({ success: false, message: 'Sender or Receiver not found' });
    }

    // Create a special reconciliation expense
    // Payer of the expense is the debtor (fromUser).
    // The sole beneficiary of this payment is the creditor (toUser).
    // Amount is the settled amount.
    const settlementExpense = await Expense.create({
      title: `${fromUser.name} paid ${toUser.name} (Settlement)`,
      description: `Reconciliation via ${paymentMethod || 'Cash'}`,
      amount: parseFloat(amount),
      paidBy: fromUserId,
      date: new Date(),
      category: 'Other',
      group: groupId,
      splitType: 'custom',
      isSettlement: true,
      participants: [
        {
          user: toUserId,
          amount: parseFloat(amount),
          percentage: 100,
        }
      ]
    });

    // Recalculate settlement optimizations
    const expenses = await Expense.find({ group: groupId });
    const optimized = calculateOptimizedSettlements(group.members, expenses);

    let settlement = await Settlement.findOne({ group: groupId });
    if (!settlement) {
      settlement = new Settlement({ group: groupId, transactions: [] });
    }

    settlement.transactions = optimized.map(tx => ({
      from: tx.from,
      to: tx.to,
      amount: tx.amount,
      status: 'pending'
    }));

    await settlement.save();

    res.status(201).json({
      success: true,
      message: 'Settlement recorded successfully',
      data: settlementExpense
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
