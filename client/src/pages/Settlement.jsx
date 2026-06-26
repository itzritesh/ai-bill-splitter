import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getGroupById } from '../services/groupApi.js';
import { getSettlement, settleTransaction } from '../services/expenseApi.js';
import { useAuth } from '../context/AuthContext.jsx';
import SettlementCard from '../components/SettlementCard.jsx';
import { ArrowLeft, CheckCircle, Wallet, Loader2, Sparkles } from 'lucide-react';
import { showToast } from '../App.jsx';

const Settlement = () => {
  const { groupId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSettlementData = async () => {
    try {
      const groupRes = await getGroupById(groupId);
      if (groupRes.success) {
        setGroup(groupRes.data);
      }

      const settleRes = await getSettlement(groupId);
      if (settleRes.success) {
        setSettlements(settleRes.data.transactions || []);
      }
    } catch (err) {
      showToast(err.message || 'Failed to retrieve settlements', 'error');
      navigate(`/groups/${groupId}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettlementData();
  }, [groupId]);

  const handleRecordSettlement = async (payload) => {
    try {
      const response = await settleTransaction(groupId, payload);
      if (response.success) {
        // Refresh settlements list
        const refresh = await getSettlement(groupId);
        if (refresh.success) {
          setSettlements(refresh.data.transactions || []);
        }
      }
    } catch (err) {
      showToast(err.message || 'Failed to settle balance', 'error');
      throw err; // bubble error to stop spinner in card
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
          <span className="text-xs text-slate-400 font-semibold tracking-wider">CALCULATING RECONCILIATIONS...</span>
        </div>
      </div>
    );
  }

  // Filter settlements: see which ones involve the logged-in user
  const userOwesList = settlements.filter(s => s.from._id === user._id);
  const userReceivesList = settlements.filter(s => s.to._id === user._id);
  const unrelatedList = settlements.filter(s => s.from._id !== user._id && s.to._id !== user._id);

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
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
          Optimize & Settle Balances
        </h1>
        <p className="text-xs text-slate-400 font-semibold mt-1">
          Minimum transaction routing calculations for {group?.name}.
        </p>
      </div>

      {settlements.length === 0 ? (
        /* Empty State */
        <div className="glass-card border rounded-3xl p-10 flex flex-col items-center justify-center text-center gap-4 py-16">
          <CheckCircle className="w-16 h-16 text-emerald-500/80 animate-bounce" />
          <div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Group is fully settled!</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-sm">
              All net member balances are at zero. No reconciliation transactions are currently required.
            </p>
          </div>
          <Link
            to={`/groups/${groupId}`}
            className="mt-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-brand-500 text-white rounded-2xl font-bold tracking-wider text-xs transition-colors duration-200"
          >
            GO TO EXPENSES
          </Link>
        </div>
      ) : (
        /* Settlement Lists */
        <div className="space-y-6">
          
          {/* AI Banner explaining minimum transaction optimization */}
          <div className="p-4 border rounded-3xl bg-indigo-500/5 dark:bg-indigo-500/10 border-brand-500/25 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 dark:text-indigo-200 leading-relaxed">
              <span className="font-bold block mb-1">AI Optimal Settlement Enabled</span>
              Transactions are routed using standard matrix reduction. Instead of everyone paying each other multiple small sums, we calculate the absolute minimum transfers needed to clear all group debt.
            </div>
          </div>

          {/* User's action section */}
          {(userOwesList.length > 0 || userReceivesList.length > 0) && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                Your Settlements
              </h3>

              {/* What user owes */}
              {userOwesList.map((tx, idx) => (
                <SettlementCard
                  key={`owe-${idx}`}
                  tx={tx}
                  currency={group?.currency}
                  onSettle={handleRecordSettlement}
                  isPayer={true}
                />
              ))}

              {/* What user is owed */}
              {userReceivesList.map((tx, idx) => (
                <SettlementCard
                  key={`receive-${idx}`}
                  tx={tx}
                  currency={group?.currency}
                  onSettle={handleRecordSettlement}
                  isPayer={false}
                />
              ))}
            </div>
          )}

          {/* Other members' settlements */}
          {unrelatedList.length > 0 && (
            <div className="space-y-4 pt-4">
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                Other Reconciliations
              </h3>
              {unrelatedList.map((tx, idx) => (
                <SettlementCard
                  key={`unrelated-${idx}`}
                  tx={tx}
                  currency={group?.currency}
                  onSettle={handleRecordSettlement}
                  isPayer={false}
                />
              ))}
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default Settlement;
