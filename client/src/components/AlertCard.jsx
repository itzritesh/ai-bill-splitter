import React from 'react';
import { AlertTriangle, ShieldCheck, CheckCircle2, RefreshCw } from 'lucide-react';

const AlertCard = ({ alerts }) => {
  const getSeverityStyles = (severity) => {
    switch (severity) {
      case 'high':
        return 'bg-rose-500/10 border-rose-500/20 text-rose-500';
      case 'medium':
        return 'bg-amber-500/10 border-amber-500/20 text-amber-500';
      case 'low':
      default:
        return 'bg-indigo-500/10 border-indigo-500/20 text-indigo-500';
    }
  };

  return (
    <div className="glass-card border rounded-3xl p-6 h-full min-h-[300px] flex flex-col justify-between">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-rose-500/10 text-rose-500 rounded-lg">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          </div>
          <h3 className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100">
            Unusual Spending Alerts
          </h3>
        </div>

        {/* Alerts Stack */}
        <div className="space-y-3 mt-3 max-h-[320px] overflow-y-auto pr-1">
          {alerts && alerts.length > 0 ? (
            alerts.map((alert, idx) => (
              <div
                key={idx}
                className={`p-3.5 border rounded-2xl flex items-start gap-3 transition-colors ${getSeverityStyles(alert.severity)}`}
              >
                <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div className="text-left">
                  <h4 className="text-xs font-bold leading-none mb-1 text-slate-800 dark:text-slate-200">
                    {alert.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                    {alert.description}
                  </p>
                  {alert.date && (
                    <span className="block text-[9px] text-slate-400 mt-1.5">
                      {new Date(alert.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center gap-2.5 py-12 text-slate-400">
              <ShieldCheck className="w-10 h-10 text-emerald-500/75" />
              <div className="text-center">
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">All Systems Clear</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">No anomalies detected in your group expenses.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertCard;
