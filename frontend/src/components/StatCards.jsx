import React from 'react';
import { AlertTriangle, Clock, CheckCircle2, ListFilter } from 'lucide-react';

export default function StatCards({ stats }) {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 pb-6 border-b-2 border-amber-500 font-sans">

      {/* Total Complaints */}
      <div className="bg-white p-4 border border-black flex items-center justify-between text-left">
        <div>
          <span className="text-xs font-bold text-emerald-700 block">Total Complaints</span>
          <span className="text-2xl font-bold text-black mt-1 block">{stats.total || 0}</span>
        </div>
        <div className="w-10 h-10 bg-emerald-600 border border-black flex items-center justify-center text-white flex-shrink-0">
          <ListFilter className="w-5 h-5" />
        </div>
      </div>

      {/* Pending */}
      <div className="bg-white p-4 border border-black flex items-center justify-between text-left">
        <div>
          <span className="text-xs font-bold text-emerald-700 block">Pending Action</span>
          <span className="text-2xl font-bold text-black mt-1 block">{stats.pending || 0}</span>
        </div>
        <div className="w-10 h-10 bg-emerald-600 border border-black flex items-center justify-center text-white flex-shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
      </div>

      {/* In Progress */}
      <div className="bg-white p-4 border border-black flex items-center justify-between text-left">
        <div>
          <span className="text-xs font-bold text-emerald-700 block">In Progress</span>
          <span className="text-2xl font-bold text-black mt-1 block">{stats.inProgress || 0}</span>
        </div>
        <div className="w-10 h-10 bg-emerald-600 border border-black flex items-center justify-center text-white flex-shrink-0">
          <Clock className="w-5 h-5" />
        </div>
      </div>

      {/* Resolved */}
      <div className="bg-white p-4 border border-black flex items-center justify-between text-left">
        <div>
          <span className="text-xs font-bold text-emerald-700 block">Resolved</span>
          <span className="text-2xl font-bold text-black mt-1 block">{stats.resolved || 0}</span>
        </div>
        <div className="w-10 h-10 bg-emerald-600 border border-black flex items-center justify-center text-white flex-shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      </div>

    </div>
  );
}
