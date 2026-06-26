/**
 * Local analysis function to provide rule-based fallback budget recommendations
 * when Claude API is unavailable or keys are missing.
 * 
 * @param {Array} expenses - Group expenses
 * @returns {Object} Analytical recommendations
 */
export function analyzeBudgetLocally(expenses) {
  if (!expenses || expenses.length === 0) {
    return {
      monthlyBudget: 500,
      weeklyBudget: 125,
      recommendations: [
        "Welcome! Add your first expenses to get customized AI budget recommendations.",
        "Set up standard categories like Food, Travel, and Shopping to start tracking."
      ],
      breakdowns: {}
    };
  }

  // Calculate totals by category
  const categories = {};
  let total = 0;
  
  expenses.forEach(e => {
    total += e.amount;
    categories[e.category] = (categories[e.category] || 0) + e.amount;
  });

  const recommendations = [];
  
  // Rule-based heuristic suggestions
  if (categories['Food'] && categories['Food'] > total * 0.4) {
    recommendations.push(`Food represents ${(categories['Food'] / total * 100).toFixed(0)}% of your expenses. Consider cooking together to save on food delivery and restaurants.`);
  } else {
    recommendations.push("Food budget is within a healthy proportion of overall spending.");
  }

  if (categories['Travel'] && categories['Travel'] > total * 0.3) {
    recommendations.push("Travel expenses are slightly elevated. Look for public transport alternatives or carpool schemes.");
  }

  if (categories['Shopping'] && categories['Shopping'] > total * 0.25) {
    recommendations.push(`Shopping accounts for ${(categories['Shopping'] / total * 100).toFixed(0)}% of the group total. Try establishing a cooling-off period for non-essential group purchases.`);
  }

  // General healthy tips
  recommendations.push("Establishing monthly group caps can help ensure members stay within comfortable spending limits.");
  recommendations.push(`Based on current velocity, we suggest a monthly group target budget of ${(total * 1.1).toFixed(0)}.`);

  return {
    monthlyBudget: Math.round(total * 1.1),
    weeklyBudget: Math.round((total * 1.1) / 4),
    recommendations: recommendations.slice(0, 4), // Return top 4
    categoryPercentages: Object.fromEntries(
      Object.entries(categories).map(([cat, val]) => [cat, Math.round((val / total) * 100)])
    )
  };
}

/**
 * Creates prompt string to send to Claude for spending analysis.
 * 
 * @param {Array} expenses - Group expenses
 * @returns {string} Claude prompt
 */
export function buildClaudeAnalysisPrompt(expenses) {
  const expenseSummary = expenses.map(e => ({
    title: e.title,
    amount: e.amount,
    category: e.category,
    date: e.date,
    paidBy: e.paidBy?.name || 'Unknown'
  }));

  return `
    You are an expert financial consultant and budget analyzer.
    Analyze the following list of group expenses and generate custom budgeting recommendations.
    
    Expenses:
    ${JSON.stringify(expenseSummary, null, 2)}
    
    Respond STRICTLY in JSON format with the following keys. No conversational wrapper, just the JSON block.
    {
      "monthlyBudget": number (recommended total monthly budget for this group),
      "weeklyBudget": number (recommended total weekly budget for this group),
      "recommendations": [string, string, string...] (at least 3-4 highly specific actionable advice based on categories or spending frequency),
      "analysisSummary": string (a short paragraph describing the overall spending habits of the group)
    }
  `;
}
