import React, { useState } from 'react';
import {
  X,
  Flame,
  Clock,
  CheckCircle2,
  Shield,
  MapPin,
  AlertTriangle,
  Send,
  Trash2,
  Calendar,
  User,
  Lock,
  Lightbulb,
  Droplets,
  Construction
} from 'lucide-react';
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

      // Auto-close modal when issue is resolved or rejected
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

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Pothole':
        return <AlertTriangle className="w-4 h-4" />;
      case 'Streetlight':
        return <Lightbulb className="w-4 h-4" />;
      case 'Garbage':
        return <Trash2 className="w-4 h-4" />;
      case 'Water Leakage':
        return <Droplets className="w-4 h-4" />;
      case 'Road Sign':
        return <Construction className="w-4 h-4" />;
      default:
        return <MapPin className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved':
        return (
          <span className="px-2.5 py-1 text-xs font-bold bg-emerald-600 text-white border border-black flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
          </span>
        );
      case 'In Progress':
        return (
          <span className="px-2.5 py-1 text-xs font-bold bg-white text-black border border-black flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-emerald-600" /> In Progress
          </span>
        );
      case 'Rejected':
        return (
          <span className="px-2.5 py-1 text-xs font-bold bg-neutral-100 text-black border border-black flex items-center gap-1">
            Rejected
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 text-xs font-bold bg-white text-black border border-black flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-emerald-600" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto font-sans">
      <div className="relative w-full max-w-2xl bg-white border border-black overflow-hidden my-8 max-h-[90vh] flex flex-col text-black">

        {/* Header */}
        <div className="px-6 py-4 border-b-2 border-amber-500 flex items-center justify-between bg-white gap-3">
          <div className="flex items-center gap-3 text-left min-w-0">
            <div className="w-9 h-9 bg-emerald-600 border border-black flex items-center justify-center text-white flex-shrink-0">
              {getCategoryIcon(issue.category)}
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-bold text-neutral-700 uppercase tracking-wider block">
                {issue.category}
              </span>
              <h3 className="font-bold text-lg text-emerald-700 line-clamp-1">
                {issue.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            {getStatusBadge(issue.status)}
            <button
              onClick={onClose}
              className="p-1.5 bg-white text-black border border-black hover:bg-neutral-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 text-left">

          {/* Photo & Basic Details */}
          {issue.imageUrl && (
            <div className="w-full h-64 overflow-hidden border border-black relative bg-white">
              <img
                src={issue.imageUrl}
                alt={issue.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2 right-2 px-2.5 py-1 bg-white text-[11px] font-medium text-black flex items-center gap-1 border border-black">
                <MapPin className="w-3 h-3 text-emerald-600" />
                <span>{issue.address || 'Pinned Location'}</span>
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1.5">
              Issue Description
            </h4>
            <p className="text-sm text-black leading-relaxed bg-white p-3.5 border border-black">
              {issue.description}
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-white border border-black">
              <span className="text-neutral-700 block mb-0.5">Reported By</span>
              <span className="font-bold text-black flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-emerald-600" /> {issue.reporter?.name || 'Citizen'}
              </span>
            </div>
            <div className="p-3 bg-white border border-black">
              <span className="text-neutral-700 block mb-0.5">Priority</span>
              <span className="font-bold text-black capitalize">{issue.priority || 'Medium'}</span>
            </div>
            <div className="p-3 bg-white border border-black col-span-2 sm:col-span-1">
              <span className="text-neutral-700 block mb-0.5">Reported Date</span>
              <span className="font-bold text-black flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                {new Date(issue.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Community Upvote Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white border border-black">
            <div>
              <span className="text-sm font-bold text-emerald-700 block">Support this Fix</span>
              <span className="text-xs text-neutral-700">Higher upvotes help prioritize field action</span>
            </div>
            <button
              onClick={handleUpvote}
              className={`px-4 py-2 text-xs font-bold border border-black transition-colors flex items-center gap-2 ${isUpvoted
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white hover:bg-neutral-100 text-black'
                }`}
            >
              <Flame className={`w-4 h-4 ${isUpvoted ? 'text-white fill-white' : 'text-emerald-600'}`} />
              <span>{issue.upvotes?.length || 0} Upvotes</span>
            </button>
          </div>

          {/* Admin Workflow Control Section */}
          {isAdmin && (
            <div className="p-4 bg-white border border-black space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-amber-500">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-emerald-600 border border-black flex items-center justify-center text-white">
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-sm font-bold text-emerald-700">Admin Resolution Controls</span>
                </div>
                <button
                  onClick={handleDeleteIssue}
                  className="px-2.5 py-1 bg-white hover:bg-neutral-100 text-red-700 border border-black text-xs font-semibold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Report
                </button>
              </div>

              {actionError && (
                <div className="p-2.5 bg-white border border-black text-red-700 text-xs font-semibold">
                  {actionError}
                </div>
              )}

              {isLocked ? (
                <div className="p-3 bg-neutral-100 border border-black text-black text-xs font-semibold flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Issue Handled ({issue.status}) — Locked from further changes.</span>
                </div>
              ) : (
                <>
                  <input
                    type="text"
                    placeholder="Optional admin remark..."
                    value={statusComment}
                    onChange={(e) => setStatusComment(e.target.value)}
                    className="w-full px-3 py-2 bg-white text-xs text-black border border-black focus:outline-none focus:border-emerald-700"
                  />

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      disabled={loadingAction || issue.status === 'In Progress'}
                      onClick={() => handleUpdateStatus('In Progress')}
                      className="flex-1 px-3 py-2 bg-white hover:bg-neutral-100 disabled:opacity-50 text-black border border-black font-semibold text-xs transition-colors"
                    >
                      Mark In Progress
                    </button>
                    <button
                      disabled={loadingAction}
                      onClick={() => handleUpdateStatus('Resolved')}
                      className="flex-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white border border-black font-semibold text-xs transition-colors"
                    >
                      Mark Resolved
                    </button>
                    <button
                      disabled={loadingAction}
                      onClick={() => handleUpdateStatus('Rejected')}
                      className="px-3 py-2 bg-white hover:bg-neutral-100 disabled:opacity-50 text-black border border-black font-semibold text-xs transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Activity & Status Timeline */}
          <div className="pt-4 border-t-2 border-amber-500">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-3">
              Resolution Timeline
            </h4>
            <div className="space-y-3 relative before:absolute before:inset-0 before:left-2 before:w-px before:bg-black">
              {issue.statusHistory && issue.statusHistory.length > 0 ? (
                issue.statusHistory.map((hist, index) => (
                  <div key={index} className="relative pl-6 flex flex-col text-xs space-y-0.5">
                    <div className="absolute left-0.5 top-1 w-3 h-3 bg-emerald-600 border border-black"></div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-black">{hist.status}</span>
                      <span className="text-neutral-700">• {hist.updatedBy}</span>
                      <span className="text-[10px] text-neutral-600">
                        ({new Date(hist.timestamp).toLocaleTimeString()})
                      </span>
                    </div>
                    {hist.comment && <p className="text-neutral-700 text-[11px]">{hist.comment}</p>}
                  </div>
                ))
              ) : (
                <p className="text-xs text-neutral-600">No timeline history recorded yet.</p>
              )}
            </div>
          </div>

          {/* Community Discussion / Comments */}
          <div className="pt-4 border-t-2 border-amber-500">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2.5">
              Citizen Comments ({issue.comments?.length || 0})
            </h4>

            {!isAdmin && (
              <form onSubmit={handleAddComment} className="flex gap-2 mb-3">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="flex-1 px-3 py-2 bg-white text-xs text-black border border-black focus:outline-none focus:border-emerald-700"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white border border-black font-semibold text-xs flex items-center gap-1 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post</span>
                </button>
              </form>
            )}

            <div className="space-y-2 max-h-40 overflow-y-auto">
              {issue.comments && issue.comments.length > 0 ? (
                issue.comments.map((c, idx) => (
                  <div key={idx} className="p-2.5 bg-white border border-black text-xs space-y-1">
                    <div className="flex items-center justify-between text-neutral-700">
                      <span className="font-bold text-emerald-700">{c.userName}</span>
                      <span className="text-[10px]">{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-black">{c.text}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-neutral-600">No comments posted on this report yet.</p>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
