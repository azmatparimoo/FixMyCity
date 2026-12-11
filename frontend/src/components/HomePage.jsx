import React from 'react';
import {
  MapPin,
  PlusCircle,
  ShieldCheck,
  Award,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Flame,
  Zap,
  Globe2,
  ThumbsUp,
  Inbox
} from 'lucide-react';

export default function HomePage({
  onOpenMapFeed,
  onOpenReportModal,
  issues = [],
  stats = null,
  onSelectIssue
}) {
  // Pure dynamic calculations from real-time database data
  const totalIssues = issues.length;
  const resolvedIssues = stats?.byStatus?.Resolved ?? issues.filter(i => i.status === 'Resolved').length;
  const inProgressIssues = stats?.byStatus?.['In Progress'] ?? issues.filter(i => i.status === 'In Progress').length;
  const pendingIssues = stats?.byStatus?.Pending ?? issues.filter(i => i.status === 'Pending').length;
  const resolutionPercentage = totalIssues > 0 ? Math.round((resolvedIssues / totalIssues) * 100) : 0;

  // Real unique citizen reporter count
  const activeCitizensCount = new Set(
    issues
      .map(i => i.reporter?.email || i.reporter?.name || i.reporter?._id || (typeof i.reporter === 'string' ? i.reporter : null))
      .filter(Boolean)
  ).size;

  // Real category specific resolved counts
  const garbageResolvedCount = issues.filter(i => i.category === 'Garbage' && i.status === 'Resolved').length;
  const roadResolvedCount = issues.filter(i => (i.category === 'Pothole' || i.category === 'Road Sign') && i.status === 'Resolved').length;
  const utilityResolvedCount = issues.filter(i => (i.category === 'Streetlight' || i.category === 'Water Leakage') && i.status === 'Resolved').length;

  // Showcase top 4 recent real issues for live activity feed
  const recentIssues = issues.slice(0, 4);

  return (
    <div className="flex flex-col min-h-screen bg-white text-neutral-950 font-sans selection:bg-amber-300 selection:text-black">

      {/* ================= HERO SECTION ================= */}
      <section className="relative pt-12 pb-16 md:pt-20 md:pb-28 overflow-hidden bg-white border-b border-amber-400/30">
        {/* Subtle warm gold radial glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[340px] bg-amber-300/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">

          {/* Custom Logo Display */}
          <div className="flex justify-center mb-6">
            <div className="p-2.5 rounded-3xl bg-neutral-950 border-2 border-amber-400 shadow-xl shadow-amber-500/15 hover:scale-105 transition-transform">
              <img
                src="/logo.png"
                alt="FixMyCity Logo"
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover"
              />
            </div>
          </div>

          {/* Top Live Toggle/Badge */}
          <div className="inline-flex items-center space-x-2.5 px-4 py-1.5 rounded-full bg-neutral-950 text-amber-300 border border-amber-400 shadow-md shadow-amber-500/10 mb-8">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400"></span>
            </span>
            <span className="text-xs font-semibold tracking-wide">
              Live Civic Tech Complaint & Resolution Pipeline
            </span>
          </div>

          {/* Hero Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-neutral-950 mb-6 leading-tight">
            Transform Your City. <br className="hidden sm:block" />
            <span className="text-neutral-950 underline decoration-amber-400 decoration-4 underline-offset-8">
              Report & Resolve Live.
            </span>
          </h1>

          {/* Sub-headline */}
          <p className="max-w-3xl mx-auto text-base sm:text-xl text-neutral-700 mb-10 leading-relaxed font-normal">
            FixMyCity empowers citizens to pinpoint potholes, overflowing garbage, broken streetlights, and water leaks on an interactive map. Connect directly with municipal teams for swift action.
          </p>

          {/* CTA Action Buttons Container (Black toggles with golden outlines) */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-2xl mx-auto">

            {/* PRIMARY BLACK TOGGLE WITH GOLDEN OUTLINE */}
            <button
              type="button"
              onClick={onOpenMapFeed}
              className="w-full sm:w-auto min-w-[280px] sm:min-w-[340px] group relative inline-flex items-center justify-between px-7 py-4 rounded-2xl bg-neutral-950 hover:bg-neutral-900 text-white font-bold text-base border-2 border-amber-400 shadow-lg shadow-amber-500/15 hover:shadow-amber-400/30 transition-all duration-200 transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-black border border-amber-400/70 group-hover:border-amber-300 transition">
                  <MapPin className="w-6 h-6 text-amber-400" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-extrabold tracking-wide uppercase text-amber-300">Interactive Feed</div>
                  <div className="text-xs text-neutral-300 font-medium">Explore Map & Reports</div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-1 rounded-full bg-black text-[11px] font-semibold text-amber-300 border border-amber-400/60">
                  {totalIssues} {totalIssues === 1 ? 'Complaint' : 'Complaints'}
                </span>
                <ArrowRight className="w-5 h-5 text-amber-400 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            {/* SECONDARY BLACK TOGGLE WITH GOLDEN OUTLINE */}
            <button
              type="button"
              onClick={onOpenReportModal}
              className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-neutral-950 hover:bg-neutral-900 text-amber-300 font-bold text-base border-2 border-amber-400 shadow-lg shadow-amber-500/15 hover:shadow-amber-400/30 transition-all flex items-center justify-center space-x-2 active:scale-95 cursor-pointer"
            >
              <PlusCircle className="w-5 h-5 text-amber-400" />
              <span>Report Civic Issue Now</span>
            </button>

          </div>

          {/* Real-time Dynamic Metrics Bar */}
          <div className="mt-14 pt-8 border-t border-amber-400/40 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            <div className="p-4 rounded-2xl bg-white border border-amber-400/80 shadow-sm text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-neutral-950">{resolvedIssues}</div>
              <div className="text-xs text-neutral-600 font-semibold mt-1">Issues Resolved</div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-amber-400/80 shadow-sm text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-neutral-950">{resolutionPercentage}%</div>
              <div className="text-xs text-neutral-600 font-semibold mt-1">Resolution Rate</div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-amber-400/80 shadow-sm text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-neutral-950">{inProgressIssues}</div>
              <div className="text-xs text-neutral-600 font-semibold mt-1">Active In Progress</div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-amber-400/80 shadow-sm text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-neutral-950">{activeCitizensCount}</div>
              <div className="text-xs text-neutral-600 font-semibold mt-1">Active Reporters</div>
            </div>
          </div>

        </div>
      </section>

      {/* ================= ACHIEVEMENTS & CIVIC IMPACT SECTION ================= */}
      <section className="py-16 bg-white border-b border-amber-400/30 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-neutral-950 border border-amber-400 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Civic Milestones</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-950 tracking-tight">
              Real Community Achievements & Impact
            </h2>
            <p className="text-neutral-600 text-sm sm:text-base mt-2">
              Metrics calculated directly from live reported issues and municipal status updates.
            </p>
          </div>

          {/* Dynamic Achievement Badges Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">

            <div className="p-6 rounded-2xl bg-white border-2 border-amber-400/80 hover:border-amber-500 shadow-sm relative overflow-hidden group transition">
              <div className="w-12 h-12 rounded-xl bg-neutral-950 border border-amber-400 flex items-center justify-center mb-4 text-amber-400 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-950 mb-1">Clean Neighborhoods</h3>
              <p className="text-xs text-neutral-600 mb-4">Verified garbage clearance and sanitation complaints resolved by crews.</p>
              <div className="flex items-center justify-between text-xs font-semibold text-amber-300 bg-neutral-950 px-3 py-1.5 rounded-lg border border-amber-400">
                <span>{garbageResolvedCount} Cleared</span>
                <span>Sanitation</span>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border-2 border-amber-400/80 hover:border-amber-500 shadow-sm relative overflow-hidden group transition">
              <div className="w-12 h-12 rounded-xl bg-neutral-950 border border-amber-400 flex items-center justify-center mb-4 text-amber-400 group-hover:scale-105 transition-transform">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-950 mb-1">Safe Roads & Signs</h3>
              <p className="text-xs text-neutral-600 mb-4">Potholes and road sign damage fixed through citizen reports.</p>
              <div className="flex items-center justify-between text-xs font-semibold text-amber-300 bg-neutral-950 px-3 py-1.5 rounded-lg border border-amber-400">
                <span>{roadResolvedCount} Repaired</span>
                <span>Roadways</span>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border-2 border-amber-400/80 hover:border-amber-500 shadow-sm relative overflow-hidden group transition">
              <div className="w-12 h-12 rounded-xl bg-neutral-950 border border-amber-400 flex items-center justify-center mb-4 text-amber-400 group-hover:scale-105 transition-transform">
                <Globe2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-950 mb-1">Lights & Water</h3>
              <p className="text-xs text-neutral-600 mb-4">Streetlights restored and water leakage hazards handled by municipal teams.</p>
              <div className="flex items-center justify-between text-xs font-semibold text-amber-300 bg-neutral-950 px-3 py-1.5 rounded-lg border border-amber-400">
                <span>{utilityResolvedCount} Restored</span>
                <span>Utilities</span>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border-2 border-amber-400/80 hover:border-amber-500 shadow-sm relative overflow-hidden group transition">
              <div className="w-12 h-12 rounded-xl bg-neutral-950 border border-amber-400 flex items-center justify-center mb-4 text-amber-400 group-hover:scale-105 transition-transform">
                <Flame className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-950 mb-1">Pending Action</h3>
              <p className="text-xs text-neutral-600 mb-4">Complaints logged awaiting officer review and field crew dispatch.</p>
              <div className="flex items-center justify-between text-xs font-semibold text-amber-300 bg-neutral-950 px-3 py-1.5 rounded-lg border border-amber-400">
                <span>{pendingIssues} Pending</span>
                <span>In Queue</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ================= HOW IT WORKS SECTION ================= */}
      <section className="py-16 bg-white border-b border-amber-400/30 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-neutral-950 border border-amber-400 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Simple 4-Step Process</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-950 tracking-tight">
              How FixMyCity Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

            <div className="p-6 rounded-2xl bg-white border-2 border-amber-400/80 shadow-sm relative">
              <div className="inline-block text-xs font-black text-amber-300 bg-neutral-950 border border-amber-400 px-2.5 py-0.5 rounded-md uppercase tracking-wider mb-3">Step 01</div>
              <div className="w-10 h-10 rounded-xl bg-neutral-950 border border-amber-400 flex items-center justify-center text-amber-400 mb-4">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-neutral-950 mb-2">Pin & Snap</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Click anywhere on the interactive map to drop an exact GPS location and upload a photo of the civic issue.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border-2 border-amber-400/80 shadow-sm relative">
              <div className="inline-block text-xs font-black text-amber-300 bg-neutral-950 border border-amber-400 px-2.5 py-0.5 rounded-md uppercase tracking-wider mb-3">Step 02</div>
              <div className="w-10 h-10 rounded-xl bg-neutral-950 border border-amber-400 flex items-center justify-center text-amber-400 mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-neutral-950 mb-2">Smart Route</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Our pipeline categorizes the issue (Sanitation, Roads, Electricity, Water) and alerts municipal officers.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border-2 border-amber-400/80 shadow-sm relative">
              <div className="inline-block text-xs font-black text-amber-300 bg-neutral-950 border border-amber-400 px-2.5 py-0.5 rounded-md uppercase tracking-wider mb-3">Step 03</div>
              <div className="w-10 h-10 rounded-xl bg-neutral-950 border border-amber-400 flex items-center justify-center text-amber-400 mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-neutral-950 mb-2">Field Action</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Municipal maintenance crews are dispatched with live status updates (Pending → In Progress → Resolved).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border-2 border-amber-400/80 shadow-sm relative">
              <div className="inline-block text-xs font-black text-amber-300 bg-neutral-950 border border-amber-400 px-2.5 py-0.5 rounded-md uppercase tracking-wider mb-3">Step 04</div>
              <div className="w-10 h-10 rounded-xl bg-neutral-950 border border-amber-400 flex items-center justify-center text-amber-400 mb-4">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-neutral-950 mb-2">Verified Fix</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Resolution photo is posted, community members verify the fix, and karma points are awarded.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ================= LIVE ACTIVITY TICKER / RECENT REPORTS ================= */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 tracking-tight flex flex-wrap items-center gap-2.5">
                <span>Recent Civic Reports</span>
                <span className="text-xs px-3 py-1 rounded-full bg-neutral-950 text-amber-300 font-semibold border border-amber-400">
                  Realtime Data ({issues.length} Total)
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1">Real complaints logged in database across the city</p>
            </div>

            <button
              type="button"
              onClick={onOpenMapFeed}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-amber-300 bg-neutral-950 border border-amber-400 hover:bg-neutral-900 transition flex items-center space-x-1.5 cursor-pointer"
            >
              <span>View All on Map</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
            </button>
          </div>

          {/* Grid of recent issue cards or Clean Empty State */}
          {recentIssues.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {recentIssues.map((issue) => (
                <div
                  key={issue._id || issue.id}
                  onClick={() => onSelectIssue && onSelectIssue(issue)}
                  className="bg-white p-5 rounded-2xl cursor-pointer hover:scale-[1.02] transition-transform border-2 border-amber-400/80 hover:border-amber-500 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-neutral-950 text-amber-300 border border-amber-400">
                        {issue.status}
                      </span>
                      <span className="text-[11px] text-neutral-600 font-semibold">
                        {issue.category || 'General'}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-neutral-950 mb-2 line-clamp-1">{issue.title}</h4>
                    <p className="text-xs text-neutral-600 line-clamp-2 mb-4">{issue.description}</p>
                  </div>

                  <div className="pt-3 border-t border-amber-400/40 flex items-center justify-between text-xs text-neutral-700">
                    <span className="flex items-center gap-1 font-medium">
                      <ThumbsUp className="w-3.5 h-3.5 text-amber-500" />
                      <span>{issue.upvotes?.length || issue.upvotes || 0} Votes</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-neutral-950 text-amber-300 border border-amber-400/80 font-semibold flex items-center gap-0.5">
                      Details &rarr;
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-10 rounded-3xl border-2 border-amber-400 shadow-sm text-center flex flex-col items-center justify-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-neutral-950 flex items-center justify-center text-amber-400 border border-amber-400">
                <Inbox className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-950">No Complaints Logged Yet</h3>
              <p className="text-xs text-neutral-600 max-w-sm">
                The database is clean with zero active reports. Log a new complaint or click anywhere on the map to get started!
              </p>
              <button
                type="button"
                onClick={onOpenReportModal}
                className="mt-2 px-5 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-900 text-amber-300 border border-amber-400 font-bold text-xs shadow-md hover:scale-105 transition cursor-pointer"
              >
                + Submit First Report
              </button>
            </div>
          )}

        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="mt-auto border-t-2 border-amber-400 bg-neutral-950 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-black border border-amber-400 flex items-center justify-center text-amber-400">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <span className="font-extrabold text-base text-white">FixMyCity</span>
              <p className="text-xs text-neutral-400">Building cleaner, safer communities together.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-amber-300/90 font-medium">
            <span>Powered by React.js & Node.js</span>
            <span>•</span>
            <span>Realtime Socket.IO Sync</span>
            <span>•</span>
            <span>OpenStreetMap & Leaflet</span>
          </div>

          <div className="text-xs text-neutral-400">
            &copy; {new Date().getFullYear()} FixMyCity. All rights reserved.
          </div>
        </div>
      </footer>

    </div>
  );
}
