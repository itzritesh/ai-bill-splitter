/**
 * Analyzes group expenses to generate unusual spending alerts
 * 
 * @param {Array} expenses - Group expenses
 * @returns {Array} List of alerts: { type, title, description, severity }
 */
export function detectUnusualSpending(expenses) {
  const alerts = [];
  if (!expenses || expenses.length === 0) {
    return alerts;
  }

  // Calculate average expense
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const avg = total / expenses.length;

  // 1. Large Expense Detection:
  // Alert if an expense is > $300 AND greater than 2.5x the average
  expenses.forEach(e => {
    if (e.amount > 300 && e.amount > avg * 2.5) {
      alerts.push({
        type: 'large-expense',
        severity: 'high',
        title: 'Large Expense Detected',
        description: `"${e.title}" of ${e.amount} is significantly higher than the group's average expense of ${avg.toFixed(0)}.`,
        date: e.date,
      });
    }
  });

  // 2. Duplicate Expense Detection:
  // Alert if two expenses have the exact same amount, category, and payer within 24 hours (86400000 ms)
  for (let i = 0; i < expenses.length; i++) {
    for (let j = i + 1; j < expenses.length; j++) {
      const e1 = expenses[i];
      const e2 = expenses[j];

      const p1 = e1.paidBy._id ? e1.paidBy._id.toString() : e1.paidBy.toString();
      const p2 = e2.paidBy._id ? e2.paidBy._id.toString() : e2.paidBy.toString();

      const timeDiff = Math.abs(new Date(e1.date).getTime() - new Date(e2.date).getTime());
      const isWithin24h = timeDiff <= 24 * 60 * 60 * 1000;

      if (e1.amount === e2.amount && e1.category === e2.category && p1 === p2 && isWithin24h) {
        alerts.push({
          type: 'duplicate',
          severity: 'medium',
          title: 'Potential Duplicate Expense',
          description: `Two identical charges of ${e1.amount} for "${e1.title}" and "${e2.title}" were registered within 24 hours.`,
          date: e2.date,
        });
      }
    }
  }

  // 3. Repeated Category Frequency:
  // Alert if there are > 4 Food logs within a 3-day window
  const foodExpenses = expenses
    .filter(e => e.category === 'Food')
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  for (let i = 0; i < foodExpenses.length - 3; i++) {
    const timeDiff = new Date(foodExpenses[i + 3].date).getTime() - new Date(foodExpenses[i].date).getTime();
    const isWithin3Days = timeDiff <= 3 * 24 * 60 * 60 * 1000;
    
    if (isWithin3Days) {
      alerts.push({
        type: 'high-frequency',
        severity: 'low',
        title: 'Frequent Food Logging',
        description: 'Frequent dining out or food delivery orders logged in a short period.',
        date: foodExpenses[i + 3].date,
      });
      break; // Only trigger one frequency alert
    }
  }

  // 4. Budget cap check:
  // Alert if total group expenses exceed $2000
  if (total > 2000) {
    alerts.push({
      type: 'budget-exceeded',
      severity: 'high',
      title: 'Total Budget Threshold Crossed',
      description: `Cumulative group spending has reached ${total.toFixed(0)}, exceeding the recommended $2000 check-point.`,
      date: new Date(),
    });
  }

  return alerts.slice(0, 5); // Return top 5 alerts
}
