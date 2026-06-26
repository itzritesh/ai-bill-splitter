import React from 'react';
import { Link } from 'react-router-dom';
import { Users, FileText, ChevronRight, BarChart3, ReceiptIndianRupee } from 'lucide-react';

const GroupCard = ({ group }) => {
  const { _id, name, description, currency, members } = group;

  return (
    <div className="glass-card hover:scale-[1.01] hover:shadow-xl hover:border-brand-500/20 border transition-all duration-300 rounded-3xl p-6 flex flex-col justify-between h-[230px] group">
      {/* Top Header */}
      <div>
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 group-hover:text-brand-500 transition-colors">
            {name}
          </h3>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/25 uppercase">
            {currency}
          </span>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 pr-4 leading-relaxed">
          {description || 'No description provided. Add one to keep your expenses organized.'}
        </p>
      </div>

      {/* Footer Info & Actions */}
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        {/* Members Count */}
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 dark:text-slate-500">
          <Users className="w-4 h-4" />
          <span>{members?.length || 0} Members</span>
        </div>

        {/* Quick Nav Actions */}
        <div className="flex gap-2">
          <Link
            to={`/groups/${_id}/analytics`}
            className="p-2 rounded-xl text-slate-400 hover:text-brand-500 hover:bg-brand-50/10 border border-slate-100 dark:border-slate-800 transition-all duration-200"
            title="Analytics"
          >
            <BarChart3 className="w-4 h-4" />
          </Link>
          <Link
            to={`/groups/${_id}/settlement`}
            className="p-2 rounded-xl text-slate-400 hover:text-brand-500 hover:bg-brand-50/10 border border-slate-100 dark:border-slate-800 transition-all duration-200"
            title="Settlement"
          >
            <ReceiptIndianRupee className="w-4 h-4" />
          </Link>
          <Link
            to={`/groups/${_id}`}
            className="px-4 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-brand-500 dark:hover:bg-brand-600 text-white rounded-xl text-xs font-semibold tracking-wider flex items-center gap-1 transition-all duration-200 shadow-sm"
          >
            View Details
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default GroupCard;
