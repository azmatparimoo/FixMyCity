import React, { useState } from 'react';
import { 
  Shield, 
  Search, 
  Eye, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  ListFilter,
  Layers,
  Lock
} from 'lucide-react';
import axios from 'axios';

export default function AdminDashboard({ issues = [], stats, onSelectIssue, onRefresh }) {
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const handleQuickStatusChange = async (issueId, newStatus) => {
    setUpdatingId(issueId);
    try {
      await axios.patch(`/api/admin/issues/${issueId}/status`, {
        status: newStatus,
        comment: `Updated via Admin Pipeline to ${newStatus}`
      });
      if (onRefresh) onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter issues based on search, status, and category
  const filteredIssues = issues.filter((issue) => {
    if (filterStatus !== 'All' && issue.status !== filterStatus) return false;
    if (filterCategory !== 'All' && issue.category !== filterCategory) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        issue.title.toLowerCase().includes(q) ||
        issue.description.toLowerCase().includes(q) ||
        (issue.address && issue.address.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-admin-pattern py-8 px-4 sm:px-6 lg:px-8 text-slate-100 font-sans">
      
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ================= DEDICATED ADMIN PIPELINE HEADER ================= */}
        <div className="admin-glass-panel p-6 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10">
              <Shield className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-white tracking-tight">Admin Resolution Pipeline</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase tracking-widest">
                  Officer Portal
                </span>
              </div>
              <p className="text-xs text-amber-200/70 mt-0.5">
                Exclusive officer workflow: execute status transitions & oversee municipal complaints.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-xs font-semibold px-4 py-2 rounded-xl bg-slate-900/90 border border-amber-500/30 text-amber-300">
            <Layers className="w-4 h-4 text-amber-400" />
            <span>Total Complaints: <strong className="text-white font-extrabold">{issues.length}</strong></span>
          </div>
        </div>

        {/* ================= CONTROLS: SEARCH & FILTERS ================= */}
        <div className="admin-glass-panel p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            
            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-amber-400/70 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search complaint title, location, or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-3 py-2 rounded-xl bg-slate-950/90 text-xs text-slate-100 border border-amber-500/30 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-slate-950/90 text-xs font-semibold text-slate-200 border border-amber-500/30 focus:outline-none focus:border-amber-400"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending ⏳</option>
              <option value="In Progress">In Progress 🚚</option>
              <option value="Resolved">Resolved (Solved) ✓</option>
              <option value="Rejected">Rejected ✕</option>
            </select>

            {/* Category Filter */}
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-slate-950/90 text-xs font-semibold text-slate-200 border border-amber-500/30 focus:outline-none focus:border-amber-400"
            >
              <option value="All">All Categories</option>
              <option value="Pothole">Potholes</option>
              <option value="Streetlight">Streetlights</option>
              <option value="Garbage">Garbage Overflow</option>
              <option value="Water Leakage">Water Leakage</option>
              <option value="Road Sign">Road Signs</option>
            </select>

          </div>

          <div className="text-xs text-amber-300/80 font-bold px-2">
            Pipeline Queue: <span className="text-white">{filteredIssues.length}</span>
          </div>
        </div>

        {/* ================= PURE ADMIN PIPELINE MANAGEMENT TABLE ================= */}
        <div className="admin-glass-panel rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/95 border-b border-amber-500/30 text-[11px] font-black text-amber-400 uppercase tracking-wider">
                  <th className="py-4 px-5">Category & Title</th>
                  <th className="py-4 px-5">Location</th>
                  <th className="py-4 px-5">Priority</th>
                  <th className="py-4 px-5">Reported By</th>
                  <th className="py-4 px-5">Admin Status Pipeline</th>
                  <th className="py-4 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-xs text-slate-200">
                {filteredIssues.length > 0 ? (
                  filteredIssues.map((issue) => {
                    const isHandledLocked = issue.status === 'Resolved' || issue.status === 'Rejected';
                    return (
                      <tr key={issue._id || issue.id} className="hover:bg-amber-950/20 transition">
                        
                        {/* Title & Category */}
                        <td className="py-4 px-5">
                          <div className="flex items-center space-x-3">
                            {issue.imageUrl && (
                              <img
                                src={issue.imageUrl.startsWith('/') ? issue.imageUrl : issue.imageUrl}
                                alt=""
                                className="w-10 h-10 rounded-xl object-cover border border-amber-500/30 flex-shrink-0"
                              />
                            )}
                            <div>
                              <span className="text-[10px] font-extrabold text-amber-400 block uppercase tracking-wider">
                                {issue.category}
                              </span>
                              <span className="font-bold text-slate-100 line-clamp-1">{issue.title}</span>
                            </div>
                          </div>
                        </td>

                        {/* Location */}
                        <td className="py-4 px-5 text-slate-400 font-mono text-[11px]">
                          <span className="line-clamp-1 max-w-xs">{issue.address || 'Geo-Tagged Location'}</span>
                        </td>

                        {/* Priority */}
                        <td className="py-4 px-5">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                            issue.priority === 'Urgent' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                            issue.priority === 'High' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40' :
                            'bg-slate-900 text-slate-300 border border-slate-700'
                          }`}>
                            {issue.priority || 'Medium'}
                          </span>
                        </td>

                        {/* Reported By */}
                        <td className="py-4 px-5 text-slate-300 font-medium">
                          {issue.reporter?.name || 'Citizen'}
                        </td>

                        {/* Admin Pipeline Status Selector - Disabled once Resolved or Rejected */}
                        <td className="py-4 px-5">
                          {isHandledLocked ? (
                            <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-slate-900 text-slate-400 border border-slate-800">
                              <Lock className="w-3 h-3 text-emerald-400" />
                              <span>{issue.status} (Locked)</span>
                            </div>
                          ) : (
                            <select
                              disabled={updatingId === (issue._id || issue.id)}
                              value={issue.status}
                              onChange={(e) => handleQuickStatusChange(issue._id || issue.id, e.target.value)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border focus:outline-none cursor-pointer shadow-md transition ${
                                issue.status === 'In Progress' ? 'bg-sky-950 text-sky-300 border-sky-500/50' :
                                'bg-amber-950 text-amber-300 border-amber-500/50'
                              }`}
                            >
                              <option value="Pending">Pending ⏳</option>
                              <option value="In Progress">In Progress 🚚</option>
                              <option value="Resolved">Resolved (Solved) ✓</option>
                              <option value="Rejected">Rejected ✕</option>
                            </select>
                          )}
                        </td>

                        {/* Manage Button */}
                        <td className="py-4 px-5 text-right">
                          <button
                            onClick={() => onSelectIssue(issue)}
                            className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black border border-amber-500/40 text-xs font-bold transition inline-flex items-center gap-1.5 shadow"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{isHandledLocked ? 'View' : 'Manage'}</span>
                          </button>
                        </td>

                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500 italic">
                      No complaints currently match the selected pipeline filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
