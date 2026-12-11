import React, { useState } from 'react';
import {
  Shield,
  Search,
  Eye,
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
        comment: `Updated via Admin Dashboard to ${newStatus}`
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
    <div className="min-h-screen bg-white py-8 px-4 sm:px-8 lg:px-12 text-black font-sans">

      <div className="w-full space-y-6">

        {/* ================= ADMIN HEADER ================= */}
        <div className="bg-white border-b-2 border-amber-500 pb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 text-left">
            <div className="w-11 h-11 bg-emerald-600 border border-black flex items-center justify-center text-white flex-shrink-0">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-emerald-700 tracking-tight">
                  Admin Resolution Dashboard
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-white text-black border border-black uppercase tracking-wider">
                  Officer Portal
                </span>
              </div>
              <p className="text-xs text-neutral-700 mt-0.5">
                Review reported issues, update field progress, and mark complaints resolved.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 bg-white border border-black text-black">
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>Total Complaints: <strong className="font-bold">{issues.length}</strong></span>
          </div>
        </div>

        {/* ================= CONTROLS: SEARCH & FILTERS ================= */}
        <div className="bg-white border border-black p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">

            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-neutral-600 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search title, location, or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white text-xs text-black border border-black focus:outline-none focus:border-emerald-700"
              />
            </div>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3.5 py-2 bg-white text-xs font-semibold text-black border border-black focus:outline-none focus:border-emerald-700"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>

            {/* Category Filter */}
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3.5 py-2 bg-white text-xs font-semibold text-black border border-black focus:outline-none focus:border-emerald-700"
            >
              <option value="All">All Categories</option>
              <option value="Pothole">Potholes</option>
              <option value="Streetlight">Streetlights</option>
              <option value="Garbage">Garbage Overflow</option>
              <option value="Water Leakage">Water Leakage</option>
              <option value="Road Sign">Road Signs</option>
            </select>

          </div>

          <div className="text-xs text-black font-semibold px-1">
            Showing: <span className="font-bold text-emerald-700">{filteredIssues.length}</span>
          </div>
        </div>

        {/* ================= ADMIN MANAGEMENT TABLE ================= */}
        <div className="bg-white border border-black overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b-2 border-amber-500 text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Category &amp; Title</th>
                  <th className="py-3.5 px-5">Location</th>
                  <th className="py-3.5 px-5">Priority</th>
                  <th className="py-3.5 px-5">Reported By</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black text-xs text-black">
                {filteredIssues.length > 0 ? (
                  filteredIssues.map((issue) => {
                    const isHandledLocked = issue.status === 'Resolved' || issue.status === 'Rejected';
                    return (
                      <tr key={issue._id || issue.id} className="hover:bg-neutral-50 transition-colors">

                        {/* Title & Category */}
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            {issue.imageUrl && (
                              <img
                                src={issue.imageUrl}
                                alt=""
                                className="w-10 h-10 object-cover border border-black flex-shrink-0"
                              />
                            )}
                            <div>
                              <span className="text-[10px] font-bold text-neutral-700 block uppercase tracking-wider">
                                {issue.category}
                              </span>
                              <span className="font-bold text-emerald-700 line-clamp-1">
                                {issue.title}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Location */}
                        <td className="py-3.5 px-5 text-neutral-800 text-[11px]">
                          <span className="line-clamp-1 max-w-xs">{issue.address || 'Pinned Location'}</span>
                        </td>

                        {/* Priority */}
                        <td className="py-3.5 px-5">
                          <span className="px-2 py-0.5 bg-white text-black border border-black text-[10px] font-bold uppercase tracking-wider">
                            {issue.priority || 'Medium'}
                          </span>
                        </td>

                        {/* Reported By */}
                        <td className="py-3.5 px-5 text-black font-medium">
                          {issue.reporter?.name || 'Citizen'}
                        </td>

                        {/* Admin Status Selector - Disabled once Resolved or Rejected */}
                        <td className="py-3.5 px-5">
                          {isHandledLocked ? (
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold bg-neutral-100 text-black border border-black">
                              <Lock className="w-3 h-3 text-emerald-600" />
                              <span>{issue.status} (Locked)</span>
                            </div>
                          ) : (
                            <select
                              disabled={updatingId === (issue._id || issue.id)}
                              value={issue.status}
                              onChange={(e) => handleQuickStatusChange(issue._id || issue.id, e.target.value)}
                              className="px-2.5 py-1.5 bg-white text-black text-xs font-semibold border border-black focus:outline-none focus:border-emerald-700 cursor-pointer"
                            >
                              <option value="Pending">Pending</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Resolved">Resolved</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          )}
                        </td>

                        {/* Manage Button */}
                        <td className="py-3.5 px-5 text-right">
                          <button
                            onClick={() => onSelectIssue(issue)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white border border-black text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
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
                    <td colSpan={6} className="py-10 text-center text-neutral-600">
                      No complaints match the selected filters.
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
