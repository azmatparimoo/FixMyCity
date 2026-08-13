import React, { useState } from 'react';
import { X, Flame, MessageSquare, Clock, CheckCircle2, Shield, MapPin, AlertTriangle, Send, Trash2, Calendar, User, Lock } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function IssueDetailModal({ issue, isOpen, onClose, onRefresh }) {
  const { user, isAdmin } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [statusComment, setStatusComment] = useState('');
  const [loadingAction, setLoadingAction] = useState(false);
  const [actionError, setActionError] = useState(null);

  if (!isOpen || !issue) return null;

  const isLocked = issue.status === 'Resolved' || issue.status === 'Rejected';
  const isUpvoted = user && issue.upvotes?.includes(user.id || user._id);

  const handleUpvote = async () => {
    try {
      await axios.post(`/api/issues/${issue._id}/upvote`, { visitorId: user ? user.id : 'anon_guest' });
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Failed to upvote:', err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      await axios.post(`/api/issues/${issue._id}/comments`, {
        text: commentText.trim(),
        userName: user ? user.name : 'Citizen'
      });
      setCommentText('');
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Failed to add comment:', err);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    if (isLocked) return;
    setLoadingAction(true);
    setActionError(null);
    try {
      await axios.patch(`/api/admin/issues/${issue._id}/status`, {
        status: newStatus,
        comment: statusComment.trim() || `Status changed to ${newStatus}`
      });
      setStatusComment('');
      if (onRefresh) onRefresh();
      
      // Auto-close pop up modal when issue is resolved or rejected
      if (newStatus === 'Resolved' || newStatus === 'Rejected') {
        onClose();
      }
    } catch (err) {
      setActionError(err.response?.data?.message || 'Status update failed.');
    } finally {
      setLoadingAction(false);
    }
  };

  const handleDeleteIssue = async () => {
    if (!window.confirm('Are you sure you want to delete this issue report?')) return;
    try {
      await axios.delete(`/api/admin/issues/${issue._id}`);
      onClose();
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Delete failed.');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Resolved (Solved)</span>;
      case 'In Progress':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40 flex items-center gap-1"><Clock className="w-3.5 h-3.5 animate-spin" /> In Progress</span>;
      case 'Rejected':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-500/20 text-slate-400 border border-slate-500/40 flex items-center gap-1">Rejected</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> Pending</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl glass-panel rounded-2xl border border-slate-800 shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">
              {issue.category === 'Pothole' && '🕳️'}
              {issue.category === 'Streetlight' && '💡'}
              {issue.category === 'Garbage' && '🗑️'}
              {issue.category === 'Water Leakage' && '💧'}
              {issue.category === 'Road Sign' && '🚧'}
              {issue.category === 'Other' && '📍'}
            </span>
            <div>
              <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider">{issue.category}</span>
              <h3 className="font-bold text-lg text-slate-100 line-clamp-1">{issue.title}</h3>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {getStatusBadge(issue.status)}
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          
          {/* Photo & Basic Details */}
          {issue.imageUrl && (
            <div className="w-full h-64 rounded-xl overflow-hidden border border-slate-800 shadow-lg relative bg-slate-900">
              <img
                src={issue.imageUrl.startsWith('/') ? issue.imageUrl : issue.imageUrl}
                alt={issue.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-md bg-slate-900/80 backdrop-blur text-[11px] text-slate-300 flex items-center gap-1 border border-slate-700">
                <MapPin className="w-3 h-3 text-sky-400" />
                <span>{issue.address || 'Geo-Tagged'}</span>
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Issue Description</h4>
            <p className="text-sm text-slate-200 leading-relaxed bg-slate-900/50 p-3.5 rounded-xl border border-slate-800/80">
              {issue.description}
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-400 block mb-0.5">Reported By</span>
              <span className="font-semibold text-slate-200 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-sky-400" /> {issue.reporter?.name || 'Citizen'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-400 block mb-0.5">Priority</span>
              <span className="font-semibold text-amber-400 capitalize">{issue.priority || 'Medium'}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 col-span-2 sm:col-span-1">
              <span className="text-slate-400 block mb-0.5">Reported Date</span>
              <span className="font-semibold text-slate-300 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                {new Date(issue.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Community Upvote Button */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/90 border border-slate-800">
            <div>
              <span className="text-sm font-bold text-slate-100 block">Support this Fix</span>
              <span className="text-xs text-slate-400">Higher upvotes gain faster municipal priority</span>
            </div>
            <button
              onClick={handleUpvote}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition flex items-center space-x-2 ${
                isUpvoted
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
              }`}
            >
              <Flame className={`w-4 h-4 ${isUpvoted ? 'text-white fill-white' : 'text-orange-400'}`} />
              <span>{issue.upvotes?.length || 0} Upvotes</span>
            </button>
          </div>

          {/* Admin Workflow Pipeline Control Section */}
          {isAdmin && (
            <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-amber-400" />
                  <span className="text-sm font-bold text-amber-300">Admin Resolution Pipeline</span>
                </div>
                <button
                  onClick={handleDeleteIssue}
                  className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Report
                </button>
              </div>

              {actionError && (
                <div className="p-2 rounded bg-rose-500/20 text-rose-300 text-xs">{actionError}</div>
              )}

              {isLocked ? (
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Issue Handled ({issue.status}) — Permanently locked from further modification.</span>
                </div>
              ) : (
                <>
                  <input
                    type="text"
                    placeholder="Optional admin work order remark..."
                    value={statusComment}
                    onChange={(e) => setStatusComment(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 text-xs text-slate-100 border border-slate-700 focus:outline-none"
                  />

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      disabled={loadingAction || issue.status === 'In Progress'}
                      onClick={() => handleUpdateStatus('In Progress')}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs transition"
                    >
                      Mark In Progress
                    </button>
                    <button
                      disabled={loadingAction}
                      onClick={() => handleUpdateStatus('Resolved')}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs transition"
                    >
                      Mark Resolved ✓
                    </button>
                    <button
                      disabled={loadingAction}
                      onClick={() => handleUpdateStatus('Rejected')}
                      className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-slate-300 font-bold text-xs transition"
                    >
                      Reject
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Activity & Status Timeline */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Resolution Timeline</h4>
            <div className="space-y-3 relative before:absolute before:inset-0 before:left-3 before:w-0.5 before:bg-slate-800">
              {issue.statusHistory && issue.statusHistory.length > 0 ? (
                issue.statusHistory.map((hist, index) => (
                  <div key={index} className="relative pl-7 flex flex-col text-xs space-y-0.5">
                    <div className="absolute left-1.5 top-1 w-3 h-3 rounded-full bg-sky-500 ring-4 ring-slate-950"></div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-200">{hist.status}</span>
                      <span className="text-slate-500">• {hist.updatedBy}</span>
                      <span className="text-[10px] text-slate-500">({new Date(hist.timestamp).toLocaleTimeString()})</span>
                    </div>
                    {hist.comment && <p className="text-slate-400 italic text-[11px]">{hist.comment}</p>}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 italic">No timeline history recorded yet.</p>
              )}
            </div>
          </div>

          {/* Community Discussion / Comments (Hidden for Admin, Visible for Citizens) */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Citizen Comments ({issue.comments?.length || 0})
            </h4>

            {/* Hide citizen comment input box on Admin side */}
            {!isAdmin && (
              <form onSubmit={handleAddComment} className="flex gap-2 mb-3">
                <input
                  type="text"
                  placeholder="Add a citizen comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-900 text-xs text-slate-100 border border-slate-700 focus:outline-none focus:border-sky-500"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post</span>
                </button>
              </form>
            )}

            <div className="space-y-2 max-h-40 overflow-y-auto">
              {issue.comments && issue.comments.length > 0 ? (
                issue.comments.map((c, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-xs space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="font-semibold text-sky-300">{c.userName}</span>
                      <span className="text-[10px]">{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-slate-200">{c.text}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 italic">No citizen comments posted on this report yet.</p>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
