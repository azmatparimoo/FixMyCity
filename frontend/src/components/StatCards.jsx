import React from 'react';
import { AlertTriangle, Clock, CheckCircle2, ListFilter, Activity } from 'lucide-react';

export default function StatCards({ stats }) {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      
      {/* Total Complaints */}
      <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-400 block">Total Complaints</span>
          <span className="text-2xl font-extrabold text-white mt-1 block">{stats.total || 0}</span>
        </div>
        <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
          <ListFilter className="w-5 h-5" />
        </div>
      </div>

      {/* Pending */}
      <div className="glass-card p-4 rounded-2xl border border-amber-500/20 bg-amber-950/10 flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-amber-400 block">Pending Action</span>
          <span className="text-2xl font-extrabold text-amber-300 mt-1 block">{stats.pending || 0}</span>
        </div>
        <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <AlertTriangle className="w-5 h-5" />
        </div>
      </div>

      {/* In Progress */}
      <div className="glass-card p-4 rounded-2xl border border-blue-500/20 bg-blue-950/10 flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-blue-400 block">In Progress</span>
          <span className="text-2xl font-extrabold text-blue-300 mt-1 block">{stats.inProgress || 0}</span>
        </div>
        <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
          <Clock className="w-5 h-5 animate-spin" />
        </div>
      </div>

      {/* Resolved */}
      <div className="glass-card p-4 rounded-2xl border border-emerald-500/20 bg-emerald-950/10 flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-emerald-400 block">Resolved</span>
          <span className="text-2xl font-extrabold text-emerald-300 mt-1 block">{stats.resolved || 0}</span>
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      </div>

    </div>
  );
}
