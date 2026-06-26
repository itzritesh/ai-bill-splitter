import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getGroupById } from '../services/groupApi.js';
import { createExpense } from '../services/expenseApi.js';
import ReceiptUpload from '../components/ReceiptUpload.jsx';
import ExpenseForm from '../components/ExpenseForm.jsx';
import { ArrowLeft, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { showToast } from '../App.jsx';

const AddExpense = () => {
  const { groupId } = useParams();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ocrData, setOcrData] = useState(null);
  const [formSubmitLoading, setFormSubmitLoading] = useState(false);

  useEffect(() => {
    const fetchGroup = async () => {
      try {
        const response = await getGroupById(groupId);
        if (response.success && response.data) {
          setGroup(response.data);
        }
      } catch (err) {
        showToast(err.message || 'Failed to retrieve group details', 'error');
        navigate('/groups');
      } finally {
        setLoading(false);
      }
    };

    fetchGroup();
  }, [groupId]);

  const handleParsedReceipt = (data) => {
    setOcrData(data);
    showToast('Form auto-populated from receipt!', 'success');
  };

  const handleFormSubmit = async (payload) => {
    setFormSubmitLoading(true);
    try {
      const response = await createExpense({
        ...payload,
        group: groupId,
      });

      if (response.success) {
        showToast('Expense created successfully!', 'success');
        navigate(`/groups/${groupId}`);
      }
    } catch (err) {
      showToast(err.message || 'Failed to save expense', 'error');
    } finally {
      setFormSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
          <span className="text-xs text-slate-400 font-semibold tracking-wider">LOADING GROUP...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex items-center gap-4">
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
          Add Expense to {group?.name}
        </h1>
        <p className="text-xs text-slate-400 font-semibold mt-1">
          Configure a split or scan a receipt using Google Vision OCR.
        </p>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Receipt Uploader OCR */}
        <div className="lg:col-span-1 space-y-4">
          <ReceiptUpload onParsedReceipt={handleParsedReceipt} />
          {ocrData && (
            <div className="p-4 border rounded-2xl bg-indigo-500/5 dark:bg-indigo-500/10 border-brand-500/25 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-slate-600 dark:text-indigo-200">
                <span className="font-bold block mb-1">AI Autofill Active</span>
                Extracted from <span className="font-semibold text-slate-800 dark:text-white">"{ocrData.merchant}"</span>. Double check the prices and click submit.
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Expense split configuration */}
        <div className="lg:col-span-2">
          {group && (
            <ExpenseForm
              groupMembers={group.members}
              onSubmit={handleFormSubmit}
              initialOcrData={ocrData}
              currency={group.currency}
            />
          )}
        </div>

      </div>
    </div>
  );
};

export default AddExpense;
