import React, { useState } from 'react';
import { ArrowRight, IndianRupee, Wallet, Check, Landmark, ShieldCheck } from 'lucide-react';
import { showToast } from '../App.jsx';

const SettlementCard = ({ tx, currency = 'USD', onSettle, isPayer }) => {
  const { from, to, amount } = tx;
  const [loading, setLoading] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('Cash');
  const [showMethods, setShowMethods] = useState(false);

  const paymentMethods = [
    { id: 'UPI', name: 'UPI / Scan QR', icon: Wallet, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10' },
    { id: 'Bank Transfer', name: 'Bank Account', icon: Landmark, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10' },
    { id: 'Cash', name: 'Cash', icon: IndianRupee, color: 'text-amber-500 bg-amber-50 dark:bg-amber-500/10' },
    { id: 'Wallet', name: 'E-Wallet', icon: Wallet, color: 'text-rose-500 bg-rose-50 dark:bg-rose-500/10' },
  ];

  const handlePay = async () => {
    setLoading(true);
    try {
      await onSettle({
        fromUserId: from._id,
        toUserId: to._id,
        amount,
        paymentMethod: selectedMethod,
      });
      showToast(`Debt of ${currency} ${amount} marked as settled!`, 'success');
      setShowMethods(false);
    } catch (err) {
      showToast(err.message || 'Settlement failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card border rounded-3xl p-5 hover:shadow-lg transition-all duration-300">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Payer and Payee visual block */}
        <div className="flex items-center gap-4 w-full sm:w-auto justify-center sm:justify-start">
          {/* Debtor */}
          <div className="flex flex-col items-center gap-1.5 text-center">
            <img
              src={from.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
              alt={from.name}
              className="w-12 h-12 rounded-2xl object-cover ring-2 ring-rose-500/20"
            />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 max-w-[80px] truncate">
              {from.name}
            </span>
            <span className="text-[9px] text-rose-500 font-bold uppercase tracking-wider">Owes</span>
          </div>

          <ArrowRight className="w-5 h-5 text-slate-400 animate-pulse" />

          {/* Creditor */}
          <div className="flex flex-col items-center gap-1.5 text-center">
            <img
              src={to.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
              alt={to.name}
              className="w-12 h-12 rounded-2xl object-cover ring-2 ring-emerald-500/20"
            />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 max-w-[80px] truncate">
              {to.name}
            </span>
            <span className="text-[9px] text-emerald-500 font-bold uppercase tracking-wider">Receives</span>
          </div>
        </div>

        {/* Amount description */}
        <div className="text-center sm:text-right">
          <p className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            {currency} {amount.toFixed(2)}
          </p>
          <p className="text-[10px] text-slate-400 font-medium">
            Optimal reconciliation transfer
          </p>
        </div>

        {/* Action Button */}
        <div className="flex flex-col gap-2 w-full sm:w-auto">
          {showMethods ? (
            <div className="flex flex-col gap-2 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-2xl border border-slate-100 dark:border-slate-850">
              <span className="text-[9px] font-bold text-slate-400 uppercase mb-1">Select Transfer Method:</span>
              <div className="grid grid-cols-2 gap-1.5 w-full sm:w-60">
                {paymentMethods.map(method => {
                  const Icon = method.icon;
                  const active = selectedMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      onClick={() => setSelectedMethod(method.id)}
                      className={`flex items-center gap-1.5 p-1.5 rounded-xl border text-[10px] font-bold transition-all ${
                        active
                          ? 'border-brand-500 text-brand-600 dark:text-brand-400 bg-brand-500/5'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {method.id}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 mt-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  onClick={() => setShowMethods(false)}
                  className="flex-1 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900"
                >
                  Cancel
                </button>
                <button
                  disabled={loading}
                  onClick={handlePay}
                  className="flex-1 py-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-[10px] font-bold flex items-center justify-center gap-1"
                >
                  <Check className="w-3 h-3" />
                  Confirm Pay
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowMethods(true)}
              className={`px-5 py-2.5 rounded-2xl text-xs font-bold tracking-wider flex items-center justify-center gap-1.5 transition-all duration-200 shadow-sm ${
                isPayer
                  ? 'bg-brand-500 hover:bg-brand-600 text-white shadow-brand-500/20'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
              }`}
            >
              Record Payment
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettlementCard;
