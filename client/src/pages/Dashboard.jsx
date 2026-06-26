import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getGroups } from '../services/groupApi.js';
import { getExpenses } from '../services/expenseApi.js';
import { analyzeGroup } from '../services/aiApi.js';
import { useAuth } from '../context/AuthContext.jsx';
import SpendingCard from '../components/SpendingCard.jsx';
import BudgetCard from '../components/BudgetCard.jsx';
import AlertCard from '../components/AlertCard.jsx';
import { LayoutGrid, Users, PlusCircle, ArrowRight, HelpCircle, Loader2, RefreshCw } from 'lucide-react';
import { showToast } from '../App.jsx';

const Dashboard = () => {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [allGroupExpenses, setAllGroupExpenses] = useState([]);
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const groupsRes = await getGroups();
        if (groupsRes.success && groupsRes.data) {
          setGroups(groupsRes.data);
          
          if (groupsRes.data.length > 0) {
            setSelectedGroup(groupsRes.data[0]);
          }
        }
      } catch (err) {
        showToast(err.message || 'Failed to fetch dashboard data', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // Fetch expenses and AI insights when selected group changes
  useEffect(() => {
    if (!selectedGroup) return;

    const fetchGroupDetails = async () => {
      setAiLoading(true);
      try {
        // Fetch expenses
        const expRes = await getExpenses(selectedGroup._id);
        if (expRes.success) {
          setAllGroupExpenses(expRes.data);
          setExpenses(expRes.data.slice(0, 5)); // Keep top 5 recent
        }

        // Fetch AI budget analysis & warnings
        const aiRes = await analyzeGroup(selectedGroup._id);
        if (aiRes.success) {
          setAiData(aiRes.data);
        }
      } catch (err) {
        console.error('Failed to load group details on dashboard:', err);
      } finally {
        setAiLoading(false);
      }
    };

    fetchGroupDetails();
  }, [selectedGroup]);

  // Aggregate user balance details for all groups
  const calculateTotalBalances = () => {
    let totalSpentInCurrentGroup = 0;
    let userSpent = 0;
    let userOwed = 0;

    allGroupExpenses.forEach(e => {
      // Exclude settlements from the group's total spending
      if (!e.isSettlement) {
        totalSpentInCurrentGroup += e.amount;
      }
      
      const payerId = e.paidBy._id ? e.paidBy._id.toString() : e.paidBy.toString();
      if (payerId === user._id) {
        userSpent += e.amount;
      }

      e.participants.forEach(p => {
        const participantId = p.user._id ? p.user._id.toString() : p.user.toString();
        if (participantId === user._id) {
          userOwed += p.amount;
        }
      });
    });

    const netPosition = userSpent - userOwed;
    return {
      groupTotal: totalSpentInCurrentGroup,
      userSpent,
      userOwed,
      netPosition
    };
  };

  const { groupTotal, userSpent, userOwed, netPosition } = calculateTotalBalances();

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-1/4 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-[300px] bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-[300px] bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      {/* Welcome header & Group Switcher */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
            Welcome, {user.name}
          </h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">
            Track, split, and optimize group expenses with smart insights.
          </p>
        </div>

        {groups.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-400 uppercase">Selected Group:</span>
            <select
              value={selectedGroup?._id || ''}
              onChange={(e) => {
                const found = groups.find(g => g._id === e.target.value);
                if (found) setSelectedGroup(found);
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {groups.map(g => (
                <option key={g._id} value={g._id}>{g.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {groups.length === 0 ? (
        /* Empty State */
        <div className="glass-card border rounded-3xl p-10 flex flex-col items-center justify-center text-center gap-4 py-16">
          <Users className="w-16 h-16 text-slate-300 dark:text-slate-700 animate-bounce" />
          <div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Create your first group</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-sm">
              Add your friends or roommates to start logging expenses, optimizing debts, and utilizing AI receipt parsing.
            </p>
          </div>
          <Link
            to="/groups"
            className="mt-2 px-5 py-3 bg-brand-500 hover:bg-brand-600 active:scale-[0.99] text-white rounded-2xl font-bold tracking-wider text-xs shadow-md shadow-brand-500/25 flex items-center gap-1.5 transition-all duration-200"
          >
            <PlusCircle className="w-4 h-4" />
            GO TO GROUPS
          </Link>
        </div>
      ) : (
        /* Dashboard layout */
        <div className="space-y-6">
          {/* Dashboard Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <SpendingCard
              title="Total Groups"
              amount={groups.length}
              subtitle="Active groups managed"
              iconType="trend"
              currency=""
            />
            <SpendingCard
              title="Group Total Spend"
              amount={groupTotal}
              subtitle={`Current spending in ${selectedGroup?.name}`}
              iconType="spent"
              currency={selectedGroup?.currency}
            />
            <SpendingCard
              title="You Paid"
              amount={userSpent}
              subtitle="Your aggregate funding contributions"
              iconType="balance"
              currency={selectedGroup?.currency}
            />
            <SpendingCard
              title="Net Balance"
              amount={Math.abs(netPosition)}
              subtitle={netPosition >= 0 ? "Others owe you money" : "You owe others money"}
              iconType={netPosition >= 0 ? 'saving' : 'trend'}
              currency={selectedGroup?.currency}
            />
          </div>

          {/* AI Insights & Unusual Alerts grids */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {aiLoading ? (
              <div className="glass-card border rounded-3xl p-6 h-[320px] flex items-center justify-center">
                <div className="flex flex-col items-center gap-2 text-slate-400">
                  <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
                  <span className="text-xs font-semibold tracking-wider">Analyzing spending patterns...</span>
                </div>
              </div>
            ) : (
              <BudgetCard budgetData={aiData?.budget} currency={selectedGroup?.currency} />
            )}

            {aiLoading ? (
              <div className="glass-card border rounded-3xl p-6 h-[320px] flex items-center justify-center">
                <div className="flex flex-col items-center gap-2 text-slate-400">
                  <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
                  <span className="text-xs font-semibold tracking-wider">Scanning anomalies...</span>
                </div>
              </div>
            ) : (
              <AlertCard alerts={aiData?.alerts} />
            )}
          </div>

          {/* Recent Activity List */}
          <div className="glass-card border rounded-3xl p-6">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100">
                Recent Expenses
              </h3>
              <Link
                to={`/groups/${selectedGroup?._id}`}
                className="text-xs font-bold text-brand-500 hover:text-brand-600 flex items-center gap-1"
              >
                View group details
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {expenses.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {expenses.map((expense) => (
                  <div key={expense._id} className="flex justify-between items-center py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                        {expense.category.charAt(0)}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 leading-tight">
                          {expense.title}
                        </h4>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                          Paid by <span className="font-semibold">{expense.paidBy.name}</span> on {new Date(expense.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                        {selectedGroup?.currency} {expense.amount.toFixed(2)}
                      </p>
                      <p className="text-[10px] text-slate-400 capitalize">
                        {expense.splitType} split
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-8 text-slate-400">
                <HelpCircle className="w-8 h-8 text-slate-500" />
                <span className="text-xs">No expenses registered in this group yet.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
