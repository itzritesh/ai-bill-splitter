import Group from '../models/Group.js';
import Expense from '../models/Expense.js';
import { analyzeSpendingPatterns } from '../utils/spendingPattern.js';

// @desc    Get analytics for a specific group
// @route   GET /api/analytics/:groupId
// @access  Private
export const getGroupAnalytics = async (req, res) => {
  const { groupId } = req.params;
  const currentUserId = req.user._id.toString();

  try {
    const group = await Group.findById(groupId).populate('members', 'name email avatar');
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    // Verify user is member
    const isMember = group.members.some(m => m._id.toString() === currentUserId);
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized to view analytics' });
    }

    const expenses = await Expense.find({ group: groupId }).populate('paidBy', 'name email avatar');

    // Run spending patterns analyzer
    const patterns = analyzeSpendingPatterns(group.members, expenses);

    // Compute current user metrics
    let userPaid = 0;
    let userOwed = 0;

    expenses.forEach(e => {
      const payerId = e.paidBy._id ? e.paidBy._id.toString() : e.paidBy.toString();
      if (payerId === currentUserId) {
        userPaid += e.amount;
      }

      e.participants.forEach(p => {
        const participantId = p.user._id ? p.user._id.toString() : p.user.toString();
        if (participantId === currentUserId) {
          userOwed += p.amount;
        }
      });
    });

    const netBalance = Math.round((userPaid - userOwed) * 100) / 100;
    const fairShare = Math.round(userOwed * 100) / 100;

    res.json({
      success: true,
      data: {
        ...patterns,
        userMetrics: {
          totalPaid: Math.round(userPaid * 100) / 100,
          fairShare,
          netBalance, // Positive if others owe user, negative if user owes others
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
