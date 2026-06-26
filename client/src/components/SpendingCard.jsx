import React from 'react';
import { TrendingUp, CreditCard, Landmark, PiggyBank } from 'lucide-react';

const SpendingCard = ({ title, amount, subtitle, iconType = 'spent', currency = 'USD' }) => {
  const icons = {
    spent: { icon: CreditCard, color: 'text-brand-500 bg-brand-500/10' },
    balance: { icon: Landmark, color: 'text-emerald-500 bg-emerald-500/10' },
    saving: { icon: PiggyBank, color: 'text-amber-500 bg-amber-500/10' },
    trend: { icon: TrendingUp, color: 'text-indigo-500 bg-indigo-500/10' },
  };

  const selected = icons[iconType] || icons.spent;
  const Icon = selected.icon;

  return (
    <div className="glass-card border rounded-3xl p-6 flex items-center justify-between hover:translate-y-[-2px] transition-all duration-300">
      <div className="space-y-1.5">
        <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          {title}
        </span>
        <h4 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
          {currency} {typeof amount === 'number' ? amount.toFixed(2) : amount}
        </h4>
        <span className="block text-xs text-slate-500 dark:text-slate-400 font-semibold">
          {subtitle}
        </span>
      </div>

      <div className={`p-4 rounded-2xl flex-shrink-0 ${selected.color}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
};

export default SpendingCard;
