/**
 * Performs deep spending pattern analysis for a group
 * 
 * @param {Array} members - Members of the group
 * @param {Array} expenses - List of group expenses
 * @returns {Object} Spending pattern metrics
 */
export function analyzeSpendingPatterns(members, rawExpenses) {
  const expenses = (rawExpenses || []).filter(e => !e.isSettlement);

  if (expenses.length === 0) {
    return {
      highestSpender: { name: 'N/A', amount: 0 },
      lowestSpender: { name: 'N/A', amount: 0 },
      mostActiveMember: { name: 'N/A', count: 0 },
      averageExpense: 0,
      totalExpenses: 0,
      categoryBreakdown: {},
      monthlyBreakdown: {},
      topSpendingDay: 'N/A',
      topMerchant: 'N/A',
    };
  }

  const memberMap = {};
  members.forEach(m => {
    const id = m._id ? m._id.toString() : m.toString();
    const name = m.name || 'Unknown Member';
    memberMap[id] = { name, spent: 0, count: 0 };
  });

  let totalAmount = 0;
  const categories = {};
  const monthly = {};
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const daySpending = Array(7).fill(0);
  const merchantTotals = {};

  expenses.forEach(e => {
    const payerId = e.paidBy._id ? e.paidBy._id.toString() : e.paidBy.toString();
    const amount = e.amount;
    totalAmount += amount;

    // Track user totals
    if (memberMap[payerId]) {
      memberMap[payerId].spent += amount;
      memberMap[payerId].count += 1;
    }

    // Category breakdown
    categories[e.category] = (categories[e.category] || 0) + amount;

    // Monthly breakdown (Format: YYYY-MM)
    const d = new Date(e.date);
    if (!isNaN(d.getTime())) {
      const monthKey = d.toLocaleString('default', { month: 'short', year: 'numeric' });
      monthly[monthKey] = (monthly[monthKey] || 0) + amount;

      // Day of week
      const dayIdx = d.getDay();
      daySpending[dayIdx] += amount;
    }

    // Top merchant (heuristically parsed from title)
    const titleClean = e.title.trim().split(/\s+/)[0]; // Use first word as merchant candidate
    if (titleClean) {
      const merchantKey = titleClean.charAt(0).toUpperCase() + titleClean.slice(1).toLowerCase();
      merchantTotals[merchantKey] = (merchantTotals[merchantKey] || 0) + amount;
    }
  });

  // Convert memberMap to array to calculate min/max
  const memberStats = Object.values(memberMap);

  let highestSpender = { name: 'N/A', amount: 0 };
  let lowestSpender = { name: 'N/A', amount: Infinity };
  let mostActiveMember = { name: 'N/A', count: 0 };

  if (memberStats.length > 0) {
    memberStats.forEach(stat => {
      if (stat.spent > highestSpender.amount) {
        highestSpender = { name: stat.name, amount: Math.round(stat.spent * 100) / 100 };
      }
      if (stat.spent < lowestSpender.amount) {
        lowestSpender = { name: stat.name, amount: Math.round(stat.spent * 100) / 100 };
      }
      if (stat.count > mostActiveMember.count) {
        mostActiveMember = { name: stat.name, count: stat.count };
      }
    });

    if (lowestSpender.amount === Infinity) {
      lowestSpender = { name: 'N/A', amount: 0 };
    }
  } else {
    lowestSpender = { name: 'N/A', amount: 0 };
  }

  // Top Day
  let maxDayIdx = 0;
  let maxDayVal = 0;
  daySpending.forEach((val, idx) => {
    if (val > maxDayVal) {
      maxDayVal = val;
      maxDayIdx = idx;
    }
  });
  const topSpendingDay = maxDayVal > 0 ? daysOfWeek[maxDayIdx] : 'N/A';

  // Top Merchant
  let topMerchant = 'N/A';
  let maxMerchantVal = 0;
  Object.entries(merchantTotals).forEach(([merchant, val]) => {
    if (val > maxMerchantVal) {
      maxMerchantVal = val;
      topMerchant = merchant;
    }
  });

  return {
    highestSpender,
    lowestSpender,
    mostActiveMember,
    averageExpense: Math.round((totalAmount / expenses.length) * 100) / 100,
    totalExpenses: Math.round(totalAmount * 100) / 100,
    categoryBreakdown: Object.fromEntries(
      Object.entries(categories).map(([k, v]) => [k, Math.round(v * 100) / 100])
    ),
    monthlyBreakdown: Object.fromEntries(
      Object.entries(monthly).map(([k, v]) => [k, Math.round(v * 100) / 100])
    ),
    topSpendingDay,
    topMerchant,
  };
}
