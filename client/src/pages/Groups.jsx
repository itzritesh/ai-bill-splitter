import React, { useState, useEffect } from 'react';
import { getGroups, createGroup } from '../services/groupApi.js';
import GroupCard from '../components/GroupCard.jsx';
import { PlusCircle, Loader2, Users, HelpCircle, X } from 'lucide-react';
import { showToast } from '../App.jsx';

const Groups = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState('INR');

  const currencies = ['INR', 'USD', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY'];

  const fetchGroups = async () => {
    try {
      const response = await getGroups();
      if (response.success && response.data) {
        setGroups(response.data);
      }
    } catch (err) {
      showToast(err.message || 'Failed to retrieve groups list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Group name is required', 'error');
      return;
    }

    setModalLoading(true);
    try {
      const response = await createGroup({
        name,
        description,
        currency,
        members: [] // creator is added automatically inside backend
      });

      if (response.success && response.data) {
        showToast('Group created successfully!', 'success');
        setGroups(prev => [response.data, ...prev]);
        setShowModal(false);
        // Reset fields
        setName('');
        setDescription('');
        setCurrency('INR');
      }
    } catch (err) {
      showToast(err.message || 'Failed to create group', 'error');
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-10 w-1/4 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          <div className="h-10 w-32 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-[230px] bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-[230px] bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-[230px] bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      {/* Title Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
            Group Expense Managers
          </h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">
            Organize trips, bills, shared dinners, and co-living utilities.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 bg-brand-500 hover:bg-brand-600 active:scale-[0.99] text-white rounded-xl text-xs font-bold tracking-wider flex items-center gap-1.5 transition-all duration-200 shadow-md shadow-brand-500/20"
        >
          <PlusCircle className="w-4 h-4" />
          CREATE GROUP
        </button>
      </div>

      {/* Grid List */}
      {groups.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map(group => (
            <GroupCard key={group._id} group={group} />
          ))}
        </div>
      ) : (
        <div className="glass-card border rounded-3xl p-10 flex flex-col items-center justify-center text-center gap-4 py-16">
          <Users className="w-16 h-16 text-slate-300 dark:text-slate-700 animate-pulse" />
          <div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">No groups found</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-sm">
              You are not a member of any group. Create a new group to start tracking splits.
            </p>
          </div>
        </div>
      )}

      {/* Modal Dialog */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel border rounded-3xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">
              Create New Group
            </h3>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">
                  Group Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ski Trip 2026"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
                />
              </div>

              {/* Currency */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">
                  Primary Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900 focus:outline-none text-sm text-slate-800 dark:text-slate-200"
                >
                  {currencies.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">
                  Description
                </label>
                <textarea
                  placeholder="e.g. Shared expenses for snowboarding cabin rentals and grocery runs"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="3"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 active:scale-[0.99] text-white rounded-xl font-bold tracking-wider text-sm shadow-lg shadow-brand-500/25 transition-all duration-200 flex items-center justify-center gap-1.5"
                >
                  {modalLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      CREATING...
                    </>
                  ) : (
                    'CREATE GROUP'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Groups;
