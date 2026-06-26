import React from 'react';
import { Sparkles, CalendarRange, HelpCircle, ArrowRight } from 'lucide-react';

const BudgetCard = ({ budgetData, currency = 'USD' }) => {
  const { monthlyBudget = 0, weeklyBudget = 0, recommendations = [] } = budgetData || {};

  return (
    <div className="glass-card border rounded-3xl p-6 glow-indigo flex flex-col justify-between h-full min-h-[300px]">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-brand-500/10 text-brand-500 rounded-lg">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100">
            AI Budget Recommendations
          </h3>
        </div>

        {/* Dynamic Budget Targets */}
        <div className="grid grid-cols-2 gap-4 mt-3">
          <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-850 text-left">
            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Monthly Suggestion
            </span>
            <span className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
              {currency} {monthlyBudget}
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-850 text-left">
            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Weekly Velocity Suggestion
            </span>
            <span className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
              {currency} {weeklyBudget}
            </span>
          </div>
        </div>

        {/* Actionable recommendations list */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-850 space-y-2.5">
          <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider text-left">
            AI Action Plan:
          </span>
          {recommendations.length > 0 ? (
            <ul className="space-y-2.5 text-left">
              {recommendations.map((rec, idx) => (
                <li key={idx} className="flex gap-2.5 text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                  <ArrowRight className="w-3.5 h-3.5 text-brand-500 flex-shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-2 py-4 text-slate-400">
              <HelpCircle className="w-5 h-5 text-slate-500 animate-bounce" />
              <span className="text-xs">No AI insights generated yet. Add some group expenses!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BudgetCard;
