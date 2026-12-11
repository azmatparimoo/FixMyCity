import React from 'react';
import {
  Flame,
  Eye,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Lightbulb,
  Trash2,
  Droplets,
  Construction
} from 'lucide-react';

export default function IssueList({ issues = [], onSelectIssue, onOpenReportModal }) {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved':
        return (
          <span className="px-2.5 py-0.5 text-[11px] font-bold bg-emerald-600 text-white border border-black flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Resolved
          </span>
        );
      case 'In Progress':
        return (
          <span className="px-2.5 py-0.5 text-[11px] font-bold bg-white text-black border border-black flex items-center gap-1">
            <Clock className="w-3 h-3 text-emerald-600" /> In Progress
          </span>
        );
      case 'Rejected':
        return (
          <span className="px-2.5 py-0.5 text-[11px] font-bold bg-neutral-100 text-black border border-black flex items-center gap-1">
            Rejected
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 text-[11px] font-bold bg-white text-black border border-black flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-emerald-600" /> Pending
          </span>
        );
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Pothole':
        return <AlertTriangle className="w-3.5 h-3.5" />;
      case 'Streetlight':
        return <Lightbulb className="w-3.5 h-3.5" />;
      case 'Garbage':
        return <Trash2 className="w-3.5 h-3.5" />;
      case 'Water Leakage':
        return <Droplets className="w-3.5 h-3.5" />;
      case 'Road Sign':
        return <Construction className="w-3.5 h-3.5" />;
      default:
        return <MapPin className="w-3.5 h-3.5" />;
    }
  };

  if (issues.length === 0) {
    return (
      <div className="flex flex-col items-start justify-center p-8 text-left bg-white border border-black my-4 font-sans">
        <div className="w-10 h-10 bg-emerald-600 border border-black flex items-center justify-center text-white mb-3">
          <MapPin className="w-5 h-5" />
        </div>
        <h4 className="font-bold text-lg text-emerald-700">No Complaints Found</h4>
        <p className="text-sm text-neutral-700 max-w-md mt-1 mb-4">
          No civic issues match your filter settings. Submit a report to log a new issue.
        </p>
        <button
          onClick={onOpenReportModal}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm border border-black transition-colors"
        >
          Report an Issue Now
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-sans">
      {issues.map((issue) => (
        <div
          key={issue._id}
          className="bg-white border border-black flex flex-col justify-between text-left"
        >
          {/* Card Image Banner */}
          {issue.imageUrl ? (
            <div className="relative h-44 w-full bg-white border-b border-black overflow-hidden">
              <img
                src={issue.imageUrl}
                alt={issue.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 px-2 py-1 bg-white text-xs font-bold text-black border border-black flex items-center gap-1.5">
                <span className="w-5 h-5 bg-emerald-600 text-white flex items-center justify-center">
                  {getCategoryIcon(issue.category)}
                </span>
                <span>{issue.category}</span>
              </div>
              <div className="absolute top-3 right-3">
                {getStatusBadge(issue.status)}
              </div>
            </div>
          ) : (
            <div className="p-4 bg-white border-b-2 border-amber-500 flex items-center justify-between">
              <span className="text-xs font-bold text-black flex items-center gap-2">
                <span className="w-6 h-6 bg-emerald-600 border border-black text-white flex items-center justify-center">
                  {getCategoryIcon(issue.category)}
                </span>
                <span>{issue.category}</span>
              </span>
              {getStatusBadge(issue.status)}
            </div>
          )}

          {/* Card Body */}
          <div className="p-4 space-y-2 flex-1">
            <h4
              className="font-bold text-base text-emerald-700 line-clamp-1 hover:underline cursor-pointer"
              onClick={() => onSelectIssue(issue)}
            >
              {issue.title}
            </h4>
            <p className="text-xs text-neutral-700 line-clamp-2 leading-relaxed">
              {issue.description}
            </p>
            <div className="flex items-center text-[11px] text-neutral-800 gap-1.5 pt-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <span className="truncate">{issue.address || 'Pinned Coordinates'}</span>
            </div>
          </div>

          {/* Card Footer */}
          <div className="px-4 py-3 bg-white border-t border-black flex items-center justify-between text-xs">
            <div className="flex items-center gap-3 text-black">
              <span className="flex items-center gap-1 font-semibold">
                <Flame className="w-3.5 h-3.5 text-emerald-600" /> {issue.upvotes?.length || 0}
              </span>
              <span className="flex items-center gap-1 font-semibold">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" /> {issue.comments?.length || 0}
              </span>
            </div>

            <button
              onClick={() => onSelectIssue(issue)}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white border border-black text-xs font-semibold transition-colors flex items-center gap-1"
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
