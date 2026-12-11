import React from 'react';
import {
  MapPin,
  PlusCircle,
  ShieldCheck,
  Clock,
  CheckCircle2,
  ArrowRight,
  Zap,
  Globe2,
  ThumbsUp,
  Inbox,
  AlertCircle
} from 'lucide-react';

export default function HomePage({
  onOpenMapFeed,
  onOpenReportModal,
  issues = [],
  stats = null,
  onSelectIssue
}) {
  // Dynamic calculations from database data
  const totalIssues = issues.length;
  const resolvedIssues = stats?.byStatus?.Resolved ?? issues.filter(i => i.status === 'Resolved').length;
  const inProgressIssues = stats?.byStatus?.['In Progress'] ?? issues.filter(i => i.status === 'In Progress').length;
  const pendingIssues = stats?.byStatus?.Pending ?? issues.filter(i => i.status === 'Pending').length;
  const resolutionPercentage = totalIssues > 0 ? Math.round((resolvedIssues / totalIssues) * 100) : 0;

  const activeCitizensCount = new Set(
    issues
      .map(i => i.reporter?.email || i.reporter?.name || i.reporter?._id || (typeof i.reporter === 'string' ? i.reporter : null))
      .filter(Boolean)
  ).size;

  const garbageResolvedCount = issues.filter(i => i.category === 'Garbage' && i.status === 'Resolved').length;
  const roadResolvedCount = issues.filter(i => (i.category === 'Pothole' || i.category === 'Road Sign') && i.status === 'Resolved').length;
  const utilityResolvedCount = issues.filter(i => (i.category === 'Streetlight' || i.category === 'Water Leakage') && i.status === 'Resolved').length;

  const recentIssues = issues.slice(0, 4);

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans">

      {/* ================= HERO SECTION ================= */}
      <section className="pt-12 pb-16 md:pt-16 md:pb-24 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex flex-col items-start text-left">
            <div className="flex items-center gap-3 mb-6">
              <img
                src="/logo.png"
                alt="FixMyCity"
                className="w-12 h-12 rounded-lg object-cover border border-slate-800"
              />
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-900 border border-slate-800 text-xs font-medium text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Live Issue Tracking
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white mb-5 leading-tight">
              Doorstep Waste Pickup &amp; Civic Issue Reporting
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-slate-300 mb-8 leading-relaxed">
              Report uncollected garbage, potholes, broken streetlights, and water leaks directly on the city map. Track municipal cleanup and field repairs in real time.
            </p>

            {/* Key Services Checklist (Matches Reference Layout) */}
            <div className="mb-8 w-full">
              <h2 className="text-lg font-bold text-emerald-400 mb-3">
                Key Services Covered
              </h2>
              <ul className="space-y-2 text-sm sm:text-base text-slate-200 list-disc list-inside">
                <li>Doorstep garbage pickup and sanitation clearance</li>
                <li>Pothole patching and damaged road sign repair</li>
                <li>Streetlight outage and water leakage resolution</li>
                <li>Live map tracking for residential and commercial areas</li>
              </ul>
            </div>

            {/* Flat Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <button
                onClick={onOpenReportModal}
                className="px-6 py-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm sm:text-base transition-colors flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-5 h-5" />
                <span>Report an Issue</span>
              </button>

              <button
                onClick={onOpenMapFeed}
                className="px-6 py-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-100 font-semibold text-sm sm:text-base border border-slate-700 transition-colors flex items-center justify-center gap-3"
              >
                <MapPin className="w-5 h-5 text-emerald-400" />
                <span>Explore Map Feed</span>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-xs font-medium text-emerald-400 border border-slate-700">
                  {totalIssues} {totalIssues === 1 ? 'Report' : 'Reports'}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Flat Metrics Row */}
          <div className="mt-12 pt-8 border-t border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-2xl sm:text-3xl font-bold text-emerald-400">{resolvedIssues}</div>
              <div className="text-xs text-slate-400 font-medium mt-1">Issues Resolved</div>
            </div>
            <div className="p-4 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-2xl sm:text-3xl font-bold text-white">{resolutionPercentage}%</div>
              <div className="text-xs text-slate-400 font-medium mt-1">Resolution Rate</div>
            </div>
            <div className="p-4 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-2xl sm:text-3xl font-bold text-sky-400">{inProgressIssues}</div>
              <div className="text-xs text-slate-400 font-medium mt-1">In Progress</div>
            </div>
            <div className="p-4 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-2xl sm:text-3xl font-bold text-amber-400">{activeCitizensCount}</div>
              <div className="text-xs text-slate-400 font-medium mt-1">Active Reporters</div>
            </div>
          </div>

        </div>
      </section>

      {/* ================= CATEGORY STATUS SECTION ================= */}
      <section className="py-14 bg-slate-900/40 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Resolution Summary by Category
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Live counts based on verified field updates.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

            <div className="p-5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="w-10 h-10 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center mb-4 text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">Waste &amp; Sanitation</h3>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Garbage pickups and street cleaning completed by sanitation crews.
              </p>
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-400 bg-slate-950 px-3 py-2 rounded border border-slate-800">
                <span>{garbageResolvedCount} Cleared</span>
                <span>Sanitation</span>
              </div>
            </div>

            <div className="p-5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="w-10 h-10 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center mb-4 text-sky-400">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">Roads &amp; Signage</h3>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Potholes filled and damaged road signs replaced.
              </p>
              <div className="flex items-center justify-between text-xs font-semibold text-sky-400 bg-slate-950 px-3 py-2 rounded border border-slate-800">
                <span>{roadResolvedCount} Repaired</span>
                <span>Roadways</span>
              </div>
            </div>

            <div className="p-5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="w-10 h-10 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center mb-4 text-teal-400">
                <Globe2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">Lights &amp; Water</h3>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Streetlights repaired and water leaks sealed by utility teams.
              </p>
              <div className="flex items-center justify-between text-xs font-semibold text-teal-400 bg-slate-950 px-3 py-2 rounded border border-slate-800">
                <span>{utilityResolvedCount} Restored</span>
                <span>Utilities</span>
              </div>
            </div>

            <div className="p-5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="w-10 h-10 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center mb-4 text-amber-400">
                <AlertCircle className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">Pending Review</h3>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Logged reports awaiting inspection and crew assignment.
              </p>
              <div className="flex items-center justify-between text-xs font-semibold text-amber-400 bg-slate-950 px-3 py-2 rounded border border-slate-800">
                <span>{pendingIssues} Pending</span>
                <span>In Queue</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS SECTION ================= */}
      <section className="py-14 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              How It Works
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Four steps from report submission to verified resolution.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">

            <div className="p-5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">Step 01</div>
              <div className="w-9 h-9 rounded-md bg-slate-800 flex items-center justify-center text-emerald-400 mb-3">
                <MapPin className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-white mb-1.5">Pin Location</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Select the exact spot on the map and attach a photo of the problem.
              </p>
            </div>

            <div className="p-5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">Step 02</div>
              <div className="w-9 h-9 rounded-md bg-slate-800 flex items-center justify-center text-emerald-400 mb-3">
                <Zap className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-white mb-1.5">Assign Department</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Reports are routed to sanitation, roads, water, or electrical teams.
              </p>
            </div>

            <div className="p-5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">Step 03</div>
              <div className="w-9 h-9 rounded-md bg-slate-800 flex items-center justify-center text-emerald-400 mb-3">
                <Clock className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-white mb-1.5">Track Status</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Follow live progress as status moves from Pending to In Progress and Resolved.
              </p>
            </div>

            <div className="p-5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">Step 04</div>
              <div className="w-9 h-9 rounded-md bg-slate-800 flex items-center justify-center text-emerald-400 mb-3">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-white mb-1.5">Confirm Fix</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Review the completion update once the issue is cleared on site.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ================= RECENT REPORTS SECTION ================= */}
      <section className="py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Recent Reports
                </h2>
                <span className="text-xs px-2.5 py-0.5 rounded bg-slate-900 text-emerald-400 font-medium border border-slate-800">
                  {issues.length} Total
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Latest issues submitted across the city
              </p>
            </div>

            <button
              onClick={onOpenMapFeed}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-emerald-400 bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <span>View All on Map</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentIssues.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentIssues.map((issue) => (
                <div
                  key={issue._id || issue.id}
                  onClick={() => onSelectIssue && onSelectIssue(issue)}
                  className="p-5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 cursor-pointer transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${issue.status === 'Resolved'
                            ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                            : issue.status === 'In Progress'
                              ? 'bg-sky-950 text-sky-400 border-sky-800'
                              : 'bg-amber-950 text-amber-400 border-amber-800'
                          }`}
                      >
                        {issue.status}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {issue.category || 'General'}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white mb-2 line-clamp-1">
                      {issue.title}
                    </h4>
                    <p className="text-xs text-slate-400 line-clamp-2 mb-4">
                      {issue.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{issue.upvotes?.length || issue.upvotes || 0}</span>
                    </span>
                    <span className="text-emerald-400 font-medium">
                      Details &rarr;
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-lg bg-slate-900 border border-slate-800 text-center flex flex-col items-center justify-center space-y-3">
              <div className="w-10 h-10 rounded-md bg-slate-800 flex items-center justify-center text-emerald-400 border border-slate-700">
                <Inbox className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">No Reports Logged Yet</h3>
              <p className="text-xs text-slate-400 max-w-sm">
                There are currently no active issues. Submit a report or open the map to pin a location.
              </p>
              <button
                onClick={onOpenReportModal}
                className="mt-1 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors"
              >
                Submit First Report
              </button>
            </div>
          )}

        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="mt-auto border-t border-slate-800 bg-slate-950 py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded bg-emerald-600 flex items-center justify-center text-white">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm text-white">FixMyCity</span>
              <p className="text-xs text-slate-400">Civic Issue &amp; Waste Pickup Tracker</p>
            </div>
          </div>

          <div className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} FixMyCity. All rights reserved.
          </div>
        </div>
      </footer>

    </div>
  );
}
