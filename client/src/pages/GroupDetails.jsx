import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getGroupById, deleteGroup, inviteMember, removeMember } from '../services/groupApi.js';
import { getExpenses, deleteExpense } from '../services/expenseApi.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Users, Plus, Trash2, Calendar, FileText, BarChart3, ReceiptIndianRupee, ArrowLeft, RefreshCw, UserPlus, CreditCard, ChevronDown, ChevronUp } from 'lucide-react';
import { showToast } from '../App.jsx';

const GroupDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [expandedExpense, setExpandedExpense] = useState(null);

  const fetchGroupData = async () => {
    try {
      const groupRes = await getGroupById(id);
      if (groupRes.success) {
        setGroup(groupRes.data);
      }

      const expensesRes = await getExpenses(id);
      if (expensesRes.success) {
        setExpenses(expensesRes.data);
      }
    } catch (err) {
      showToast(err.message || 'Failed to fetch group details', 'error');
      navigate('/groups');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroupData();
  }, [id]);

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    setInviteLoading(true);
    try {
      const response = await inviteMember(id, inviteEmail);
      if (response.success) {
        showToast('Member invited successfully!', 'success');
        setGroup(response.data);
        setInviteEmail('');
      }
    } catch (err) {
      showToast(err.message || 'Failed to invite member', 'error');
    } finally {
      setInviteLoading(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this member?')) return;

    try {
      const response = await removeMember(id, userId);
      if (response.success) {
        showToast('Member removed successfully', 'success');
        setGroup(response.data);
        // Reload expenses since balances shift
        const expensesRes = await getExpenses(id);
        if (expensesRes.success) {
          setExpenses(expensesRes.data);
        }
      }
    } catch (err) {
      showToast(err.message || 'Failed to remove member', 'error');
    }
  };

  const handleDeleteGroup = async () => {
    if (!window.confirm('Are you sure you want to delete this group? All associated expenses will be permanently lost!')) return;

    try {
      const response = await deleteGroup(id);
      if (response.success) {
        showToast('Group deleted successfully', 'success');
        navigate('/groups');
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete group', 'error');
    }
  };

  const handleDeleteExpense = async (expenseId, e) => {
    e.stopPropagation(); // Prevent expanding panel
    if (!window.confirm('Delete this expense?')) return;

    try {
      const response = await deleteExpense(expenseId);
      if (response.success) {
        showToast('Expense deleted successfully', 'success');
        setExpenses(prev => prev.filter(exp => exp._id !== expenseId));
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete expense', 'error');
    }
  };

  const toggleExpandExpense = (expenseId) => {
    setExpandedExpense(expandedExpense === expenseId ? null : expenseId);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-40 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-[120px] bg-slate-200 dark:bg-slate-800 rounded-3xl" />
            <div className="h-[200px] bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          </div>
          <div className="h-[300px] bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        </div>
      </div>
    );
  }

  const isCreator = group?.creator?._id === user?._id || group?.creator === user?._id;

  return (
    <div className="space-y-6 text-left">
      {/* Navigation & Actions Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Link to="/groups" className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-brand-500 transition-colors uppercase tracking-wider">
          <ArrowLeft className="w-4 h-4" />
          Back to Groups
        </Link>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to={`/groups/${id}/analytics`}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <BarChart3 className="w-4 h-4 text-brand-500" />
            Group Analytics
          </Link>
          <Link
            to={`/groups/${id}/settlement`}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <ReceiptIndianRupee className="w-4 h-4 text-emerald-500" />
            Settle Balances
          </Link>
          <Link
            to={`/groups/${id}/add-expense`}
            className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-brand-500/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </Link>
        </div>
      </div>

      {/* Main Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Group Description & Expense Feed */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card border rounded-3xl p-6 relative">
            {isCreator && (
              <button
                onClick={handleDeleteGroup}
                className="absolute top-6 right-6 p-2 text-rose-500 hover:bg-rose-50/10 rounded-xl border border-rose-500/10 hover:border-rose-500/25 transition-colors"
                title="Delete Group"
              >
                <Trash2 className="w-4.5 h-4.5" />
              </button>
            )}

            <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight pr-14">
              {group?.name}
            </h1>
            <p className="text-xs text-slate-400 font-semibold mt-1 uppercase tracking-wider">
              Base Currency: {group?.currency}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-4 leading-relaxed max-w-xl">
              {group?.description || 'No description added to this group.'}
            </p>
          </div>

          {/* Expense Feed */}
          <div className="glass-card border rounded-3xl p-6">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">
              Expenses Ledger ({expenses.length})
            </h2>

            {expenses.length > 0 ? (
              <div className="space-y-3">
                {expenses.map((expense) => {
                  const isExpanded = expandedExpense === expense._id;
                  const payerName = expense.paidBy?._id === user?._id ? 'You' : (expense.paidBy?.name || 'Unknown');
                  return (
                    <div
                      key={expense._id}
                      onClick={() => toggleExpandExpense(expense._id)}
                      className="border rounded-2xl border-slate-200 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-all overflow-hidden cursor-pointer"
                    >
                      {/* Condensed Summary row */}
                      <div className="p-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-brand-500 flex items-center justify-center font-bold border border-brand-500/15">
                            {expense.category.charAt(0)}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                              {expense.title}
                            </h4>
                            <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1">
                              <span className="font-semibold">{payerName} paid</span>
                              <span>•</span>
                              <div className="flex items-center gap-0.5">
                                <Calendar className="w-3 h-3" />
                                {new Date(expense.date).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <span className="block text-sm font-black text-slate-800 dark:text-slate-100">
                              {group.currency} {expense.amount.toFixed(2)}
                            </span>
                            <span className="block text-[9px] text-slate-400 capitalize">
                              {expense.splitType} Split
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {(expense.paidBy?._id === user?._id || isCreator) && (
                              <button
                                onClick={(e) => handleDeleteExpense(expense._id, e)}
                                className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50/10 rounded-lg transition-all"
                                title="Delete Expense"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                            {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                          </div>
                        </div>
                      </div>

                      {/* Expanded Details panel */}
                      {isExpanded && (
                        <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-850 bg-slate-100/10 dark:bg-slate-950/20 text-xs text-slate-600 dark:text-slate-350 space-y-3">
                          {expense.description && (
                            <p className="italic text-slate-400">
                              Memo: "{expense.description}"
                            </p>
                          )}

                          {/* Splits breakdown list */}
                          <div className="space-y-1.5">
                            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                              Split breakdown:
                            </span>
                            {expense.participants?.map((part) => {
                              const pName = part.user?._id === user?._id ? 'You (Share)' : part.user?.name;
                              return (
                                <div key={part.user?._id} className="flex justify-between items-center text-[11px]">
                                  <span>{pName}</span>
                                  <span className="font-bold text-slate-700 dark:text-slate-200">
                                    {group.currency} {part.amount.toFixed(2)} ({part.percentage.toFixed(0)}%)
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Items wise list details */}
                          {expense.splitType === 'item' && expense.items && expense.items.length > 0 && (
                            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-850">
                              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                                Itemized purchases:
                              </span>
                              {expense.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-start text-[11px] gap-2">
                                  <div>
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">{item.name}</span>
                                    <span className="text-[10px] text-slate-400 block">
                                      Shared by: {item.assignedTo?.map(id => {
                                        const match = group.members.find(m => m._id === id);
                                        return match ? match.name : 'Unknown';
                                      }).join(', ')}
                                    </span>
                                  </div>
                                  <span className="font-bold text-slate-700 dark:text-slate-200">
                                    {group.currency} {item.price.toFixed(2)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Receipt image display */}
                          {expense.receiptUrl && (
                            <div className="pt-3 border-t border-slate-100 dark:border-slate-850">
                              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                                Scanned Receipt:
                              </span>
                              <div className="relative w-full max-w-xs h-36 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-900 overflow-hidden flex items-center justify-center">
                                {expense.receiptUrl.toLowerCase().endsWith('.pdf') ? (
                                  <a
                                    href={expense.receiptUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-1.5 text-brand-500 font-bold hover:underline"
                                  >
                                    <FileText className="w-5 h-5" />
                                    Open Receipt PDF
                                  </a>
                                ) : (
                                  <a
                                    href={expense.receiptUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-full h-full"
                                  >
                                    <img
                                      src={expense.receiptUrl}
                                      alt="Scanned receipt"
                                      className="w-full h-full object-contain hover:scale-102 transition-transform"
                                    />
                                  </a>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 py-16 text-slate-400">
                <FileText className="w-12 h-12 text-slate-300 dark:text-slate-700" />
                <div className="text-center">
                  <span className="block font-bold text-slate-700 dark:text-slate-350">No expenses logged yet</span>
                  <span className="block text-xs mt-1">Tap Add Expense above to create the first bill split.</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Group Members Manager */}
        <div className="space-y-6">
          <div className="glass-card border rounded-3xl p-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-1.5">
              <Users className="w-5 h-5 text-brand-500" />
              Group Members ({group?.members?.length || 0})
            </h3>

            {/* Invite Form */}
            <form onSubmit={handleInviteSubmit} className="flex gap-2 mb-5">
              <input
                type="email"
                required
                placeholder="friend@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-xs"
              />
              <button
                type="submit"
                disabled={inviteLoading}
                className="px-3 py-2 bg-slate-900 hover:bg-brand-500 dark:bg-slate-850 dark:hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
              >
                {inviteLoading ? '...' : <UserPlus className="w-4 h-4" />}
              </button>
            </form>

            {/* Members List */}
            <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
              {group?.members?.map((member) => {
                const isMemberCreator = group.creator?._id === member._id || group.creator === member._id;
                const canRemove = isCreator && !isMemberCreator && member._id !== user._id;

                return (
                  <div key={member._id} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={member.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
                        alt={member.name}
                        className="w-8 h-8 rounded-xl object-cover ring-1 ring-slate-100 dark:ring-slate-850"
                      />
                      <div className="text-left">
                        <span className="block text-xs font-bold text-slate-700 dark:text-slate-350">
                          {member.name} {member._id === user._id && '(You)'}
                        </span>
                        <span className="block text-[10px] text-slate-400">
                          {isMemberCreator ? 'Group Creator' : 'Member'}
                        </span>
                      </div>
                    </div>

                    {canRemove && (
                      <button
                        onClick={() => handleRemoveMember(member._id)}
                        className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50/10 rounded-lg transition-colors"
                        title="Remove Member"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default GroupDetails;
