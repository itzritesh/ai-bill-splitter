import React, { useState, useEffect } from 'react';
import { Sparkles, Calendar, IndianRupee, ListPlus, Trash2, CheckSquare, Square, Info } from 'lucide-react';
import { showToast } from '../App.jsx';

const ExpenseForm = ({ groupMembers, onSubmit, initialValues, initialOcrData, currency = 'USD' }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState('Other');
  const [splitType, setSplitType] = useState('equal');
  const [receiptUrl, setReceiptUrl] = useState('');

  // Track splits for equal, percentage, custom
  // Array of { user: userId, percentage: number, amount: number, checked: boolean }
  const [splits, setSplits] = useState([]);

  // Track items for item-wise split
  // Array of { name: string, price: number, assignedTo: [userId, ...] }
  const [items, setItems] = useState([]);

  // Categories list
  const categories = ['Food', 'Travel', 'Fuel', 'Hotel', 'Shopping', 'Medical', 'Entertainment', 'Other'];

  // Initialize splits based on group members
  useEffect(() => {
    if (groupMembers && groupMembers.length > 0) {
      // If we have initial values (EDIT MODE)
      if (initialValues) {
        setTitle(initialValues.title || '');
        setDescription(initialValues.description || '');
        setAmount(initialValues.amount || '');
        setPaidBy(initialValues.paidBy?._id || initialValues.paidBy || '');
        if (initialValues.date) {
          setDate(new Date(initialValues.date).toISOString().split('T')[0]);
        }
        setCategory(initialValues.category || 'Other');
        setSplitType(initialValues.splitType || 'equal');
        setReceiptUrl(initialValues.receiptUrl || '');

        // Map splits
        const initialSplits = groupMembers.map(m => {
          const id = m._id.toString();
          const match = initialValues.participants?.find(p => (p.user?._id || p.user).toString() === id);
          return {
            user: id,
            name: m.name,
            checked: !!match,
            percentage: match ? match.percentage : 0,
            amount: match ? match.amount : 0
          };
        });
        setSplits(initialSplits);

        // Map items
        if (initialValues.splitType === 'item' && initialValues.items) {
          setItems(initialValues.items.map(it => ({
            name: it.name,
            price: it.price,
            assignedTo: it.assignedTo.map(u => (u._id || u).toString())
          })));
        }
      } 
      // If we have OCR data (OCR autofill)
      else if (initialOcrData) {
        setTitle(initialOcrData.merchant || '');
        setAmount(initialOcrData.amount || '');
        setCategory(initialOcrData.category || 'Other');
        setReceiptUrl(initialOcrData.receiptUrl || '');
        if (initialOcrData.date) {
          setDate(initialOcrData.date);
        }

        // Initialize splits (all active)
        const initialSplits = groupMembers.map(m => ({
          user: m._id.toString(),
          name: m.name,
          checked: true,
          percentage: Math.round((100 / groupMembers.length) * 100) / 100,
          amount: Math.round(((initialOcrData.amount || 0) / groupMembers.length) * 100) / 100
        }));
        setSplits(initialSplits);

        // Prepopulate items from OCR
        if (initialOcrData.items && initialOcrData.items.length > 0) {
          setSplitType('item');
          setItems(initialOcrData.items.map(it => ({
            name: it.name,
            price: it.price,
            assignedTo: groupMembers.map(m => m._id.toString()) // default to everyone sharing
          })));
        }
      } 
      // DEFAULT (CREATE NEW MODE)
      else {
        setPaidBy(groupMembers[0]._id.toString());
        const initialSplits = groupMembers.map(m => ({
          user: m._id.toString(),
          name: m.name,
          checked: true,
          percentage: 0,
          amount: 0
        }));
        setSplits(initialSplits);
      }
    }
  }, [groupMembers, initialValues, initialOcrData]);

  // Recalculate automatic shares when amount, splitType, or check changes
  useEffect(() => {
    if (splitType === 'equal') {
      const activeParticipants = splits.filter(s => s.checked);
      if (activeParticipants.length === 0) return;

      const amtNum = parseFloat(amount) || 0;
      const share = amtNum / activeParticipants.length;
      const pct = 100 / activeParticipants.length;

      setSplits(prev =>
        prev.map(s => {
          if (s.checked) {
            return {
              ...s,
              amount: Math.round(share * 100) / 100,
              percentage: Math.round(pct * 100) / 100
            };
          }
          return { ...s, amount: 0, percentage: 0 };
        })
      );
    }
  }, [amount, splitType, splits.map(s => s.checked).join(',')]);

  // Recalculate items totals for item-wise splits
  useEffect(() => {
    if (splitType === 'item' && items.length > 0) {
      const memberTotals = {};
      groupMembers.forEach(m => {
        memberTotals[m._id.toString()] = 0;
      });

      let calculatedTotal = 0;
      items.forEach(item => {
        const price = parseFloat(item.price) || 0;
        calculatedTotal += price;

        const assignCount = item.assignedTo.length;
        if (assignCount > 0) {
          const splitPrice = price / assignCount;
          item.assignedTo.forEach(userId => {
            if (memberTotals[userId] !== undefined) {
              memberTotals[userId] += splitPrice;
            }
          });
        }
      });

      // Update total amount input automatically
      setAmount(Math.round(calculatedTotal * 100) / 100);

      // Set computed split totals
      setSplits(prev =>
        prev.map(s => {
          const userAmt = memberTotals[s.user] || 0;
          return {
            ...s,
            checked: userAmt > 0,
            amount: Math.round(userAmt * 100) / 100,
            percentage: calculatedTotal > 0 ? Math.round((userAmt / calculatedTotal) * 100 * 100) / 100 : 0
          };
        })
      );
    }
  }, [items, splitType]);

  const handleSplitCheckToggle = (userId) => {
    setSplits(prev =>
      prev.map(s => (s.user === userId ? { ...s, checked: !s.checked } : s))
    );
  };

  const handleSplitValueChange = (userId, field, val) => {
    setSplits(prev =>
      prev.map(s => (s.user === userId ? { ...s, [field]: val } : s))
    );
  };

  // Item wise state management
  const addItem = () => {
    setItems(prev => [
      ...prev,
      { name: '', price: '', assignedTo: groupMembers.map(m => m._id.toString()) } // defaults to all members
    ]);
  };

  const removeItem = (idx) => {
    setItems(prev => prev.filter((_, i) => i !== idx));
  };

  const updateItemField = (idx, field, val) => {
    setItems(prev =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const toggleItemAssignment = (itemIdx, userId) => {
    setItems(prev =>
      prev.map((item, i) => {
        if (i !== itemIdx) return item;
        const exists = item.assignedTo.includes(userId);
        const nextAssigned = exists
          ? item.assignedTo.filter(id => id !== userId)
          : [...item.assignedTo, userId];
        return { ...item, assignedTo: nextAssigned };
      })
    );
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    if (!title.trim()) {
      showToast('Title is required', 'error');
      return;
    }
    const finalAmount = parseFloat(amount);
    if (isNaN(finalAmount) || finalAmount <= 0) {
      showToast('Amount must be greater than 0', 'error');
      return;
    }
    if (!paidBy) {
      showToast('Please select who paid', 'error');
      return;
    }

    try {
      const activeParticipants = splits.filter(s => s.checked);
      if (activeParticipants.length === 0 && splitType !== 'item') {
        showToast('At least one member must be selected in the split', 'error');
        return;
      }

      let payloadParticipants = [];

      // Validations based on splitType
      if (splitType === 'percentage') {
        const pctSum = splits.reduce((sum, s) => sum + parseFloat(s.percentage || 0), 0);
        if (Math.abs(pctSum - 100) > 0.1) {
          showToast(`Total percentages must sum to 100% (Current: ${pctSum}%)`, 'error');
          return;
        }
        payloadParticipants = splits.map(s => ({
          user: s.user,
          percentage: parseFloat(s.percentage || 0),
          amount: Math.round((parseFloat(s.percentage || 0) / 100) * finalAmount * 100) / 100
        }));
      } else if (splitType === 'custom') {
        const amtSum = splits.reduce((sum, s) => sum + parseFloat(s.amount || 0), 0);
        if (Math.abs(amtSum - finalAmount) > 0.05) {
          showToast(`Total custom split amounts must sum to ${finalAmount} (Current: ${amtSum})`, 'error');
          return;
        }
        payloadParticipants = splits.map(s => ({
          user: s.user,
          amount: parseFloat(s.amount || 0),
          percentage: Math.round((parseFloat(s.amount || 0) / finalAmount) * 100 * 100) / 100
        }));
      } else if (splitType === 'item') {
        if (items.length === 0) {
          showToast('Please add at least one item', 'error');
          return;
        }
        const hasUnassigned = items.some(it => it.assignedTo.length === 0);
        if (hasUnassigned) {
          showToast('Each item must be assigned to at least one member', 'error');
          return;
        }
        // Splits are already computed in splits array by useEffect
        payloadParticipants = splits.filter(s => s.checked).map(s => ({
          user: s.user,
          amount: s.amount,
          percentage: s.percentage
        }));
      } else {
        // Equal split
        payloadParticipants = activeParticipants.map(s => ({
          user: s.user,
          amount: s.amount,
          percentage: s.percentage
        }));
      }

      onSubmit({
        title,
        description,
        amount: finalAmount,
        paidBy,
        date,
        category,
        splitType,
        receiptUrl,
        participants: payloadParticipants,
        items: splitType === 'item' ? items : []
      });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      {/* Primary Details Panel */}
      <div className="glass-card border rounded-3xl p-6 space-y-4">
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-2">
          Expense details
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase">Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Starbucks coffee"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase">Date</label>
            <div className="relative">
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
              />
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          {/* Amount (Disabled in item split type) */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase">
              Amount ({currency}) {splitType === 'item' && '(Autocalculated)'}
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                required
                disabled={splitType === 'item'}
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm disabled:opacity-75 disabled:cursor-not-allowed"
              />
              <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm text-slate-800 dark:text-slate-200"
            >
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Paid By */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase">Paid By</label>
            <select
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm text-slate-800 dark:text-slate-200"
            >
              {groupMembers.map(m => (
                <option key={m._id} value={m._id}>{m.name}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase">Description (optional)</label>
            <input
              type="text"
              placeholder="e.g. Dinner on Friday night"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Split Method Toggle */}
      <div className="glass-card border rounded-3xl p-6">
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-4">
          Splitting method
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
          {[
            { id: 'equal', name: 'Equal' },
            { id: 'percentage', name: 'Percentage' },
            { id: 'custom', name: 'Custom' },
            { id: 'item', name: 'Item-Wise' },
          ].map(type => (
            <button
              key={type.id}
              type="button"
              onClick={() => setSplitType(type.id)}
              className={`py-2 px-4 rounded-xl text-xs font-semibold tracking-wider transition-all duration-200 ${
                splitType === type.id
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/25'
                  : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800/80 hover:bg-slate-200/50 dark:hover:bg-slate-800'
              }`}
            >
              {type.name}
            </button>
          ))}
        </div>

        {/* 1. EQUAL SPLIT VIEW */}
        {splitType === 'equal' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mb-2">
              <Info className="w-3.5 h-3.5 text-indigo-400" />
              Select which group members share this expense equally.
            </p>
            {splits.map(s => (
              <div
                key={s.user}
                onClick={() => handleSplitCheckToggle(s.user)}
                className="flex items-center justify-between p-3.5 border rounded-2xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors border-slate-200 dark:border-slate-800"
              >
                <div className="flex items-center gap-3">
                  {s.checked ? (
                    <CheckSquare className="w-5 h-5 text-brand-500" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400" />
                  )}
                  <span className={`text-sm font-medium ${s.checked ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400'}`}>
                    {s.name}
                  </span>
                </div>
                {s.checked && (
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {currency} {s.amount} ({(s.percentage || 0).toFixed(0)}%)
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* 2. PERCENTAGE SPLIT VIEW */}
        {splitType === 'percentage' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mb-4">
              <Info className="w-3.5 h-3.5 text-indigo-400" />
              Manually set the percentage split. Total must equal 100%.
            </p>
            {splits.map(s => (
              <div key={s.user} className="flex items-center justify-between p-3.5 border rounded-2xl border-slate-200 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{s.name}</span>
                <div className="flex items-center gap-3">
                  <div className="relative w-28">
                    <input
                      type="number"
                      placeholder="0"
                      min="0"
                      max="100"
                      value={s.percentage || ''}
                      onChange={(e) => handleSplitValueChange(s.user, 'percentage', parseFloat(e.target.value) || 0)}
                      className="w-full pr-8 pl-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-brand-500 text-sm text-right"
                    />
                    <span className="absolute right-3 top-2 text-xs font-semibold text-slate-400">%</span>
                  </div>
                  <span className="text-xs font-bold text-slate-400 min-w-[70px] text-right">
                    {currency} {((parseFloat(s.percentage || 0) / 100) * (parseFloat(amount) || 0)).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between text-sm font-bold text-slate-800 dark:text-slate-100">
              <span>Total Percentage:</span>
              <span className={Math.abs(splits.reduce((sum, s) => sum + parseFloat(s.percentage || 0), 0) - 100) < 0.1 ? 'text-emerald-500' : 'text-rose-500'}>
                {splits.reduce((sum, s) => sum + parseFloat(s.percentage || 0), 0).toFixed(1)}% / 100%
              </span>
            </div>
          </div>
        )}

        {/* 3. CUSTOM SPLIT VIEW */}
        {splitType === 'custom' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mb-4">
              <Info className="w-3.5 h-3.5 text-indigo-400" />
              Manually set the exact share per member. Total must equal {currency} {amount || '0'}.
            </p>
            {splits.map(s => (
              <div key={s.user} className="flex items-center justify-between p-3.5 border rounded-2xl border-slate-200 dark:border-slate-800">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{s.name}</span>
                <div className="relative w-36">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={s.amount || ''}
                    onChange={(e) => handleSplitValueChange(s.user, 'amount', parseFloat(e.target.value) || 0)}
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-55 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-brand-500 text-sm text-right"
                  />
                  <IndianRupee className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                </div>
              </div>
            ))}
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between text-sm font-bold text-slate-800 dark:text-slate-100">
              <span>Split Sum:</span>
              <span className={Math.abs(splits.reduce((sum, s) => sum + parseFloat(s.amount || 0), 0) - (parseFloat(amount) || 0)) < 0.05 ? 'text-emerald-500' : 'text-rose-500'}>
                {currency} {splits.reduce((sum, s) => sum + parseFloat(s.amount || 0), 0).toFixed(2)} / {parseFloat(amount || 0).toFixed(2)}
              </span>
            </div>
          </div>
        )}

        {/* 4. ITEM WISE SPLIT VIEW */}
        {splitType === 'item' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mb-2">
              <Info className="w-3.5 h-3.5 text-indigo-400" />
              Add items and check which group members share each item. Amount total resolves automatically.
            </p>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div key={idx} className="p-4 border rounded-2xl border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/20 space-y-3 relative group">
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="absolute top-4 right-4 p-1 text-slate-400 hover:text-rose-500 transition-colors"
                    title="Remove Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Item Name</label>
                      <input
                        type="text"
                        placeholder="Item name"
                        value={item.name}
                        onChange={(e) => updateItemField(idx, 'name', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Price ({currency})</label>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={item.price}
                          onChange={(e) => updateItemField(idx, 'price', e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none text-sm text-right"
                        />
                        <IndianRupee className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Assignees checkboxes */}
                  <div className="space-y-1">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Assigned To:</span>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {groupMembers.map(m => {
                        const isAssigned = item.assignedTo.includes(m._id.toString());
                        return (
                          <button
                            key={m._id}
                            type="button"
                            onClick={() => toggleItemAssignment(idx, m._id.toString())}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-150 ${
                              isAssigned
                                ? 'bg-brand-500 border-brand-500 text-white shadow-sm'
                                : 'bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-900'
                            }`}
                          >
                            {m.name} {isAssigned && `(${currency} ${(item.price / item.assignedTo.length).toFixed(2)})`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addItem}
              className="w-full py-2.5 border border-dashed border-indigo-500/40 text-brand-500 hover:bg-brand-50/10 rounded-xl text-xs font-bold tracking-wider flex items-center justify-center gap-1.5 transition-all"
            >
              <ListPlus className="w-4 h-4" />
              Add Receipt Item
            </button>

            {/* Split Sum Summary for items */}
            {items.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <span className="block text-xs font-bold text-slate-400 uppercase">Computed splits summary:</span>
                <div className="space-y-1.5">
                  {splits.map(s => (
                    <div key={s.user} className="flex justify-between text-xs text-slate-600 dark:text-slate-400 font-medium">
                      <span>{s.name}</span>
                      <span>{currency} {s.amount.toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm font-bold text-slate-800 dark:text-slate-100 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span>Total Calculated:</span>
                    <span>{currency} {amount}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Form Submission */}
      <button
        type="submit"
        className="w-full py-3 bg-brand-500 hover:bg-brand-600 active:scale-[0.99] text-white rounded-2xl font-bold tracking-wider text-sm shadow-lg shadow-brand-500/25 transition-all duration-200"
      >
        {initialValues ? 'Save Expense Changes' : 'Create Group Expense'}
      </button>
    </form>
  );
};

export default ExpenseForm;
