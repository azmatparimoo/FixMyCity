import React from 'react';
import { Flame, Eye, MapPin, Calendar, Clock, CheckCircle2, AlertTriangle, MessageSquare } from 'lucide-react';

export default function IssueList({ issues = [], onSelectIssue, onOpenReportModal }) {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Resolved</span>;
      case 'In Progress':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1"><Clock className="w-3 h-3 animate-spin" /> In Progress</span>;
      case 'Rejected':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-500/20 text-slate-400 border border-slate-500/30 flex items-center gap-1">Rejected</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Pending</span>;
    }
  };

  const getCategoryEmoji = (category) => {
    switch (category) {
      case 'Pothole': return '🕳️';
      case 'Streetlight': return '💡';
      case 'Garbage': return '🗑️';
      case 'Water Leakage': return '💧';
      case 'Road Sign': return '🚧';
      default: return '📍';
    }
  };

  if (issues.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-900/40 rounded-2xl border border-slate-800 my-4">
        <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
          📍
        </div>
        <h4 className="font-bold text-lg text-slate-200">No Complaints Found</h4>
        <p className="text-sm text-slate-400 max-w-sm mt-1 mb-4">
          No civic issues match your filter settings. Be the first citizen to log a complaint!
        </p>
        <button
          onClick={onOpenReportModal}
          className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-lg"
        >
          Report an Issue Now
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {issues.map((issue) => (
        <div
          key={issue._id}
          className="glass-card rounded-2xl overflow-hidden border border-slate-800 flex flex-col justify-between hover:-translate-y-1 transition duration-200"
        >
          {/* Card Image Banner */}
          {issue.imageUrl ? (
            <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
              <img
                src={issue.imageUrl.startsWith('/') ? issue.imageUrl : issue.imageUrl}
                alt={issue.title}
                className="w-full h-full object-cover transition transform hover:scale-105 duration-300"
              />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur text-xs font-bold text-slate-100 border border-slate-700 flex items-center gap-1.5">
                <span>{getCategoryEmoji(issue.category)}</span>
                <span>{issue.category}</span>
              </div>
              <div className="absolute top-3 right-3">
                {getStatusBadge(issue.status)}
              </div>
            </div>
          ) : (
            <div className="p-4 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <span>{getCategoryEmoji(issue.category)}</span>
                <span>{issue.category}</span>
              </span>
              {getStatusBadge(issue.status)}
            </div>
          )}

          {/* Card Body */}
          <div className="p-4 space-y-2 flex-1">
            <h4 className="font-bold text-base text-slate-100 line-clamp-1 hover:text-sky-400 transition cursor-pointer" onClick={() => onSelectIssue(issue)}>
              {issue.title}
            </h4>
            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
              {issue.description}
            </p>
            <div className="flex items-center text-[11px] text-slate-400 gap-1 pt-1">
              <MapPin className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
              <span className="truncate">{issue.address || 'Geo-Tagged Coordinates'}</span>
            </div>
          </div>

          {/* Card Footer */}
          <div className="px-4 py-3 bg-slate-900/60 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-3 text-slate-400">
              <span className="flex items-center gap-1 font-semibold text-orange-400">
                <Flame className="w-3.5 h-3.5 fill-orange-400" /> {issue.upvotes?.length || 0}
              </span>
              <span className="flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-sky-400" /> {issue.comments?.length || 0}
              </span>
            </div>

            <button
              onClick={() => onSelectIssue(issue)}
              className="px-3 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600 text-sky-300 hover:text-white border border-sky-500/40 text-xs font-bold transition flex items-center space-x-1"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Details</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
