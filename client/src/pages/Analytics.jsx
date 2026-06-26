import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getGroupById } from '../services/groupApi.js';
import { getAnalytics } from '../services/expenseApi.js';
import CategoryChart from '../components/CategoryChart.jsx';
import MonthlyChart from '../components/MonthlyChart.jsx';
import { ArrowLeft, Loader2, Sparkles, TrendingUp, Users, Calendar, Award, ShoppingBag, BadgeIndianRupee } from 'lucide-react';
import { showToast } from '../App.jsx';

const Analytics = () => {
  const { groupId } = useParams();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const groupRes = await getGroupById(groupId);
        if (groupRes.success) {
          setGroup(groupRes.data);
        }

        const analyticsRes = await getAnalytics(groupId);
        if (analyticsRes.success) {
          setAnalytics(analyticsRes.data);
        }
      } catch (err) {
        showToast(err.message || 'Failed to retrieve analytics', 'error');
        navigate(`/groups/${groupId}`);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [groupId]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
          <span className="text-xs text-slate-400 font-semibold tracking-wider">COMPILING ANALYTICS PAYLOAD...</span>
        </div>
      </div>
    );
  }

  const {
    highestSpender,
    lowestSpender,
    mostActiveMember,
    averageExpense,
    totalExpenses,
    categoryBreakdown,
    monthlyBreakdown,
    topSpendingDay,
    topMerchant,
    userMetrics
  } = analytics || {};

  const stats = [
    { name: 'Total Group Expenses', value: `${group?.currency} ${totalExpenses?.toFixed(2)}`, desc: 'Aggregate funding logged', icon: BadgeIndianRupee, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10' },
    { name: 'Average Expense', value: `${group?.currency} ${averageExpense?.toFixed(2)}`, desc: 'Per individual transaction', icon: TrendingUp, color: 'text-brand-500 bg-brand-500/10' },
    { name: 'Highest Spender', value: highestSpender?.name || 'N/A', desc: `Spent ${group?.currency} ${highestSpender?.amount || 0}`, icon: Award, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10' },
    { name: 'Most Active Member', value: mostActiveMember?.name || 'N/A', desc: `Logged ${mostActiveMember?.count || 0} expenses`, icon: Users, color: 'text-amber-500 bg-amber-50 dark:bg-amber-500/10' },
    { name: 'Top Spending Day', value: topSpendingDay || 'N/A', desc: 'Day of highest velocity', icon: Calendar, color: 'text-sky-500 bg-sky-50 dark:bg-sky-500/10' },
    { name: 'Top Merchant Partner', value: topMerchant || 'N/A', desc: 'Candidate of highest frequency', icon: ShoppingBag, color: 'text-rose-500 bg-rose-50 dark:bg-rose-500/10' },
  ];

  return (
    <div className="space-y-6 text-left">
      {/* Navigation Header */}
      <div className="flex items-center justify-between">
        <Link
          to={`/groups/${groupId}`}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-brand-500 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to details
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
          Spending Analysis
        </h1>
        <p className="text-xs text-slate-400 font-semibold mt-1">
          Detailed metrics, category breakdowns, and user contribution indexes for {group?.name}.
        </p>
      </div>

      {totalExpenses === 0 ? (
        /* Empty State */
        <div className="glass-card border rounded-3xl p-10 flex flex-col items-center justify-center text-center gap-4 py-16">
          <BadgeIndianRupee className="w-16 h-16 text-slate-350 dark:text-slate-700 animate-bounce" />
          <div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">No analytical trends available</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-sm">
              Log expenses inside this group to begin tracking monthly trajectories and category distributions.
            </p>
          </div>
          <Link
            to={`/groups/${groupId}/add-expense`}
            className="mt-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-2xl font-bold tracking-wider text-xs shadow-md shadow-brand-500/25 transition-all"
          >
            ADD EXPENSE
          </Link>
        </div>
      ) : (
        /* Analytics Layout */
        <div className="space-y-6">
          
          {/* User Specific index card */}
          {userMetrics && (
            <div className="p-5 border rounded-3xl bg-indigo-500/5 dark:bg-indigo-500/10 border-brand-500/25 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div className="flex items-center gap-3">
                <Sparkles className="w-8 h-8 text-brand-500 flex-shrink-0 animate-pulse" />
                <div className="text-left">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">User Index</span>
                  <span className="block text-sm font-bold text-slate-800 dark:text-slate-200">Your Share Analytics</span>
                </div>
              </div>
              <div className="text-left md:text-center border-l md:border-l border-slate-200 dark:border-slate-850 pl-4 md:pl-0">
                <span className="block text-[9px] font-bold text-slate-400 uppercase">Your Paid Contributions</span>
                <span className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                  {group?.currency} {userMetrics.totalPaid?.toFixed(2)}
                </span>
              </div>
              <div className="text-left md:text-center border-l border-slate-200 dark:border-slate-850 pl-4 md:pl-0">
                <span className="block text-[9px] font-bold text-slate-400 uppercase">Your Net Balance</span>
                <span className={`text-base font-extrabold ${userMetrics.netBalance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {userMetrics.netBalance >= 0 ? '+' : ''}{group?.currency} {userMetrics.netBalance?.toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {/* Stats Cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="glass-card border rounded-3xl p-5 flex items-center justify-between hover:translate-y-[-1px] transition-transform">
                  <div className="space-y-1 text-left">
                    <span className="block text-[9px] font-bold text-slate-450 uppercase tracking-widest">{stat.name}</span>
                    <h4 className="text-lg font-black text-slate-800 dark:text-slate-100">{stat.value}</h4>
                    <span className="block text-[10px] text-slate-400 leading-none">{stat.desc}</span>
                  </div>
                  <div className={`p-3 rounded-xl ${stat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CategoryChart data={categoryBreakdown} currency={group?.currency} />
            <MonthlyChart data={monthlyBreakdown} currency={group?.currency} />
          </div>

        </div>
      )}
    </div>
  );
};

export default Analytics;
