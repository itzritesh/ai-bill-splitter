/**
 * Calculates net balances and optimizes settlements for a group
 * to minimize the number of transfer transactions (minimum transaction optimization).
 * 
 * @param {Array} members - List of group member user IDs (or objects containing _id)
 * @param {Array} expenses - List of group expenses
 * @returns {Array} List of optimized transactions: { from, to, amount, status }
 */
export function calculateOptimizedSettlements(members, expenses) {
  const memberIds = members.map(m => m._id ? m._id.toString() : m.toString());
  
  // Initialize balances map
  const balances = {};
  memberIds.forEach(id => {
    balances[id] = 0;
  });

  // Calculate net balances for each member
  expenses.forEach(expense => {
    const paidBy = expense.paidBy._id ? expense.paidBy._id.toString() : expense.paidBy.toString();
    const amount = expense.amount;

    // Credit the payer
    if (balances[paidBy] !== undefined) {
      balances[paidBy] += amount;
    }

    // Debit the participants
    expense.participants.forEach(part => {
      const participantId = part.user._id ? part.user._id.toString() : part.user.toString();
      if (balances[participantId] !== undefined) {
        balances[participantId] -= part.amount;
      }
    });
  });

  // Separate debtors and creditors
  const debtors = [];
  const creditors = [];

  Object.entries(balances).forEach(([userId, balance]) => {
    // Avoid small float precision issues
    const roundedBalance = Math.round(balance * 100) / 100;
    if (roundedBalance < -0.01) {
      debtors.push({ userId, balance: roundedBalance });
    } else if (roundedBalance > 0.01) {
      creditors.push({ userId, balance: roundedBalance });
    }
  });

  // Sort debtors ascending (most negative first) and creditors descending (most positive first)
  debtors.sort((a, b) => a.balance - b.balance);
  creditors.sort((a, b) => b.balance - a.balance);

  const transactions = [];
  let dIdx = 0;
  let cIdx = 0;

  // Greedily match debtors with creditors
  while (dIdx < debtors.length && cIdx < creditors.length) {
    const debtor = debtors[dIdx];
    const creditor = creditors[cIdx];

    const debtAmount = -debtor.balance;
    const creditAmount = creditor.balance;
    const settleAmount = Math.min(debtAmount, creditAmount);
    const roundedSettle = Math.round(settleAmount * 100) / 100;

    if (roundedSettle > 0) {
      transactions.push({
        from: debtor.userId,
        to: creditor.userId,
        amount: roundedSettle,
        status: 'pending',
      });
    }

    debtor.balance += roundedSettle;
    creditor.balance -= roundedSettle;

    if (Math.abs(debtor.balance) < 0.01) {
      dIdx++;
    }
    if (Math.abs(creditor.balance) < 0.01) {
      cIdx++;
    }
  }

  return transactions;
}
