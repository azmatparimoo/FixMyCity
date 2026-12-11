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
    <div className="flex flex-col min-h-screen bg-white text-black font-sans">

      {/* ================= HERO SECTION ================= */}
      <section className="pt-10 pb-14 md:pt-14 md:pb-20 border-b-2 border-amber-500">
        <div className="w-full px-4 sm:px-8 lg:px-12">

          <div className="flex flex-col items-start text-left max-w-4xl">
            <div className="flex items-center gap-3 mb-5">
              <img
                src="/logo.png"
                alt="FixMyCity"
                className="w-11 h-11 object-cover border border-black"
              />
              <span className="inline-flex items-center gap-2 px-2.5 py-1 bg-white border border-black text-xs font-medium text-black">
                <span className="w-2 h-2 bg-emerald-600" />
                Live Issue Tracking
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-emerald-700 mb-4 leading-tight">
              Doorstep Waste Pickup &amp; Civic Issue Reporting
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-neutral-800 mb-7 leading-relaxed">
              Report uncollected garbage, potholes, broken streetlights, and water leaks directly on the city map. Track municipal cleanup and field repairs in real time.
            </p>

            {/* Key Services Checklist */}
            <div className="mb-8 w-full max-w-2xl">
              <h2 className="text-base font-bold text-emerald-700 mb-2.5">
                Key Services Covered
              </h2>
              <ul className="space-y-1.5 text-sm sm:text-base text-black list-disc list-inside">
                <li>Doorstep garbage pickup and sanitation clearance</li>
                <li>Pothole patching and damaged road sign repair</li>
                <li>Streetlight outage and water leakage resolution</li>
                <li>Live map tracking for residential and commercial areas</li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <button
                onClick={onOpenReportModal}
                className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm border border-black transition-colors flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Report an Issue</span>
              </button>

              <button
                onClick={onOpenMapFeed}
                className="px-5 py-3 bg-white hover:bg-neutral-100 text-black font-semibold text-sm border border-black transition-colors flex items-center justify-center gap-3"
              >
                <span className="w-6 h-6 bg-emerald-600 text-white flex items-center justify-center">
                  <MapPin className="w-3.5 h-3.5" />
                </span>
                <span>Explore Map Feed</span>
                <span className="px-2 py-0.5 text-xs font-medium text-black border border-black">
                  {totalIssues} {totalIssues === 1 ? 'Report' : 'Reports'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="mt-10 pt-8 border-t border-amber-500 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl">
            <div className="p-4 bg-white border border-black text-left">
              <div className="text-2xl sm:text-3xl font-bold text-black">{resolvedIssues}</div>
              <div className="text-xs text-neutral-700 font-medium mt-1">Issues Resolved</div>
            </div>
            <div className="p-4 bg-white border border-black text-left">
              <div className="text-2xl sm:text-3xl font-bold text-black">{resolutionPercentage}%</div>
              <div className="text-xs text-neutral-700 font-medium mt-1">Resolution Rate</div>
            </div>
            <div className="p-4 bg-white border border-black text-left">
              <div className="text-2xl sm:text-3xl font-bold text-black">{inProgressIssues}</div>
              <div className="text-xs text-neutral-700 font-medium mt-1">In Progress</div>
            </div>
            <div className="p-4 bg-white border border-black text-left">
              <div className="text-2xl sm:text-3xl font-bold text-black">{activeCitizensCount}</div>
              <div className="text-xs text-neutral-700 font-medium mt-1">Active Reporters</div>
            </div>
          </div>

        </div>
      </section>

      {/* ================= CATEGORY STATUS SECTION ================= */}
      <section className="py-12 bg-white border-b-2 border-amber-500">
        <div className="w-full px-4 sm:px-8 lg:px-12">

          <div className="mb-7 text-left">
            <h2 className="text-2xl sm:text-3xl font-bold text-emerald-700 tracking-tight">
              Resolution Summary by Category
            </h2>
            <p className="text-neutral-700 text-sm mt-1">
              Live counts based on verified field updates.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl">

            <div className="p-5 bg-white border border-black text-left flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 bg-emerald-600 border border-black flex items-center justify-center mb-4 text-white">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-emerald-700 mb-1">Waste &amp; Sanitation</h3>
                <p className="text-xs text-neutral-700 mb-4 leading-relaxed">
                  Garbage pickups and street cleaning completed by sanitation crews.
                </p>
              </div>
              <div className="pt-2.5 border-t border-black flex items-center justify-between text-xs font-semibold text-black">
                <span>{garbageResolvedCount} Cleared</span>
                <span className="text-neutral-700 font-normal">Sanitation</span>
              </div>
            </div>

            <div className="p-5 bg-white border border-black text-left flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 bg-emerald-600 border border-black flex items-center justify-center mb-4 text-white">
                  <Zap className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-emerald-700 mb-1">Roads &amp; Signage</h3>
                <p className="text-xs text-neutral-700 mb-4 leading-relaxed">
                  Potholes filled and damaged road signs replaced.
                </p>
              </div>
              <div className="pt-2.5 border-t border-black flex items-center justify-between text-xs font-semibold text-black">
                <span>{roadResolvedCount} Repaired</span>
                <span className="text-neutral-700 font-normal">Roadways</span>
              </div>
            </div>

            <div className="p-5 bg-white border border-black text-left flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 bg-emerald-600 border border-black flex items-center justify-center mb-4 text-white">
                  <Globe2 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-emerald-700 mb-1">Lights &amp; Water</h3>
                <p className="text-xs text-neutral-700 mb-4 leading-relaxed">
                  Streetlights repaired and water leaks sealed by utility teams.
                </p>
              </div>
              <div className="pt-2.5 border-t border-black flex items-center justify-between text-xs font-semibold text-black">
                <span>{utilityResolvedCount} Restored</span>
                <span className="text-neutral-700 font-normal">Utilities</span>
              </div>
            </div>

            <div className="p-5 bg-white border border-black text-left flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 bg-emerald-600 border border-black flex items-center justify-center mb-4 text-white">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-emerald-700 mb-1">Pending Review</h3>
                <p className="text-xs text-neutral-700 mb-4 leading-relaxed">
                  Logged reports awaiting inspection and crew assignment.
                </p>
              </div>
              <div className="pt-2.5 border-t border-black flex items-center justify-between text-xs font-semibold text-black">
                <span>{pendingIssues} Pending</span>
                <span className="text-neutral-700 font-normal">In Queue</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS SECTION ================= */}
      <section className="py-12 bg-white border-b-2 border-amber-500">
        <div className="w-full px-4 sm:px-8 lg:px-12">

          <div className="mb-7 text-left">
            <h2 className="text-2xl sm:text-3xl font-bold text-emerald-700 tracking-tight">
              How It Works
            </h2>
            <p className="text-neutral-700 text-sm mt-1">
              Four steps from report submission to verified resolution.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 max-w-6xl">

            <div className="p-5 bg-white border border-black text-left">
              <div className="text-xs font-bold text-black uppercase tracking-wider mb-2">Step 01</div>
              <div className="w-9 h-9 bg-emerald-600 border border-black flex items-center justify-center text-white mb-3">
                <MapPin className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-emerald-700 mb-1.5">Pin Location</h3>
              <p className="text-xs text-neutral-700 leading-relaxed">
                Select the exact spot on the map and attach a photo of the problem.
              </p>
            </div>

            <div className="p-5 bg-white border border-black text-left">
              <div className="text-xs font-bold text-black uppercase tracking-wider mb-2">Step 02</div>
              <div className="w-9 h-9 bg-emerald-600 border border-black flex items-center justify-center text-white mb-3">
                <Zap className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-emerald-700 mb-1.5">Assign Department</h3>
              <p className="text-xs text-neutral-700 leading-relaxed">
                Reports are routed to sanitation, roads, water, or electrical teams.
              </p>
            </div>

            <div className="p-5 bg-white border border-black text-left">
              <div className="text-xs font-bold text-black uppercase tracking-wider mb-2">Step 03</div>
              <div className="w-9 h-9 bg-emerald-600 border border-black flex items-center justify-center text-white mb-3">
                <Clock className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-emerald-700 mb-1.5">Track Status</h3>
              <p className="text-xs text-neutral-700 leading-relaxed">
                Follow live progress as status moves from Pending to In Progress and Resolved.
              </p>
            </div>

            <div className="p-5 bg-white border border-black text-left">
              <div className="text-xs font-bold text-black uppercase tracking-wider mb-2">Step 04</div>
              <div className="w-9 h-9 bg-emerald-600 border border-black flex items-center justify-center text-white mb-3">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-emerald-700 mb-1.5">Confirm Fix</h3>
              <p className="text-xs text-neutral-700 leading-relaxed">
                Review the completion update once the issue is cleared on site.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ================= RECENT REPORTS SECTION ================= */}
      <section className="py-12 bg-white">
        <div className="w-full px-4 sm:px-8 lg:px-12">

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-7 gap-4 max-w-6xl">
            <div className="text-left">
              <div className="flex items-center gap-2.5">
                <h2 className="text-2xl sm:text-3xl font-bold text-emerald-700 tracking-tight">
                  Recent Reports
                </h2>
                <span className="text-xs px-2 py-0.5 bg-white text-black font-medium border border-black">
                  {issues.length} Total
                </span>
              </div>
              <p className="text-xs sm:text-sm text-neutral-700 mt-1">
                Latest issues submitted across the city
              </p>
            </div>

            <button
              onClick={onOpenMapFeed}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 border border-black hover:bg-emerald-700 transition-colors flex items-center gap-1.5"
            >
              <span>View All on Map</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentIssues.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl">
              {recentIssues.map((issue) => (
                <div
                  key={issue._id || issue.id}
                  onClick={() => onSelectIssue && onSelectIssue(issue)}
                  className="p-5 bg-white border border-black hover:bg-neutral-50 cursor-pointer transition-colors flex flex-col justify-between text-left"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border border-black text-black bg-white">
                        {issue.status}
                      </span>
                      <span className="text-[11px] text-neutral-700 font-medium">
                        {issue.category || 'General'}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-emerald-700 mb-2 line-clamp-1">
                      {issue.title}
                    </h4>
                    <p className="text-xs text-neutral-700 line-clamp-2 mb-4">
                      {issue.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-black flex items-center justify-between text-xs text-black">
                    <span className="flex items-center gap-1.5">
                      <span className="w-5 h-5 bg-emerald-600 text-white flex items-center justify-center">
                        <ThumbsUp className="w-3 h-3" />
                      </span>
                      <span>{issue.upvotes?.length || issue.upvotes || 0}</span>
                    </span>
                    <span className="font-semibold text-emerald-700">
                      Details &rarr;
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 bg-white border border-black text-left max-w-6xl flex flex-col items-start space-y-3">
              <div className="w-9 h-9 bg-emerald-600 flex items-center justify-center text-white border border-black">
                <Inbox className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-emerald-700">No Reports Logged Yet</h3>
              <p className="text-xs text-neutral-700 max-w-md">
                There are currently no active issues. Submit a report or open the map to pin a location.
              </p>
              <button
                onClick={onOpenReportModal}
                className="mt-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs border border-black transition-colors"
              >
                Submit First Report
              </button>
            </div>
          )}

        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="mt-auto border-t-2 border-amber-500 bg-white py-7">
        <div className="w-full px-4 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-emerald-600 border border-black flex items-center justify-center text-white">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="text-left">
              <span className="font-bold text-sm text-emerald-700">FixMyCity</span>
              <p className="text-xs text-neutral-700">Civic Issue &amp; Waste Pickup Tracker</p>
            </div>
          </div>

          <div className="text-xs text-neutral-700">
            &copy; {new Date().getFullYear()} FixMyCity. All rights reserved.
          </div>
        </div>
      </footer>

    </div>
  );
}
