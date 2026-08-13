import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import MapView from './components/MapView';
import IssueList from './components/IssueList';
import IssueFormModal from './components/IssueFormModal';
import IssueDetailModal from './components/IssueDetailModal';
import AdminDashboard from './components/AdminDashboard';
import AuthModal from './components/AuthModal';
import { MapPin, ListFilter, Sparkles, ArrowLeft } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { useSocket } from './context/SocketContext';

export default function App() {
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const { lastNotification } = useSocket();

  // Navigation tab: 'home' (default for citizens), 'map', 'admin'
  const [activeTab, setActiveTab] = useState('home');
  const [viewMode, setViewMode] = useState('map'); // 'map' or 'cards'

  // Modals state
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);

  // Map location picker state
  const [isPickingLocation, setIsPickingLocation] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);

  // Filter & Search states
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Auto-route admin officers straight to Admin Pipeline on login
  useEffect(() => {
    if (isAdmin) {
      setActiveTab('admin');
    }
  }, [isAdmin]);

  // Citizen Authentication Guard for Reporting Issues
  const handleOpenReportModal = () => {
    if (!user || user.role !== 'citizen') {
      setIsAuthModalOpen(true);
    } else {
      setIsReportModalOpen(true);
      if (!selectedLocation) {
        setSelectedLocation({ lat: 28.6139, lng: 77.209 });
      }
    }
  };

  // Fetch issues via TanStack Query
  const {
    data: issuesData,
    isLoading: isLoadingIssues,
    refetch: refetchIssues
  } = useQuery({
    queryKey: ['issues', filterStatus, filterCategory, searchQuery],
    queryFn: async () => {
      const res = await axios.get('/api/issues', {
        params: {
          status: filterStatus,
          category: filterCategory,
          search: searchQuery
        }
      });
      return res.data.data || [];
    },
    refetchInterval: 10000 // Fast background sync fallback
  });

  // Fetch admin stats summary
  const { data: statsData, refetch: refetchStats } = useQuery({
    queryKey: ['stats'],
    queryFn: async () => {
      const res = await axios.get('/api/admin/stats');
      return res.data.stats || null;
    }
  });

  // Instant Refresh for zero-delay UI update without browser reload
  const handleRefreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ['issues'] });
    queryClient.invalidateQueries({ queryKey: ['stats'] });
    refetchIssues();
    refetchStats();
  };

  // Listen to Socket.IO real-time updates for instant live refresh
  useEffect(() => {
    if (lastNotification) {
      handleRefreshAll();
    }
  }, [lastNotification]);

  const handleLocationSelected = (coords) => {
    setSelectedLocation(coords);
    setIsPickingLocation(false);
    if (!user || user.role !== 'citizen') {
      setIsAuthModalOpen(true);
    } else {
      setIsReportModalOpen(true);
    }
  };

  const handleRequestPickLocation = () => {
    setIsReportModalOpen(false);
    setIsPickingLocation(true);
    setActiveTab('map');
    setViewMode('map');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans selection:bg-sky-500 selection:text-white">
      
      {/* Top Navbar Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenReportModal={handleOpenReportModal}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 relative flex flex-col">
        
        {/* HOMEPAGE VIEW (Default Landing for Citizens) */}
        {activeTab === 'home' && !isAdmin && (
          <HomePage
            onOpenMapFeed={() => setActiveTab('map')}
            onOpenReportModal={handleOpenReportModal}
            issues={issuesData || []}
            stats={statsData}
            onSelectIssue={(issue) => setSelectedIssue(issue)}
          />
        )}

        {/* ADMIN DASHBOARD VIEW */}
        {(activeTab === 'admin' || (isAdmin && activeTab === 'home')) && (
          <AdminDashboard
            issues={issuesData || []}
            stats={statsData}
            onSelectIssue={(issue) => setSelectedIssue(issue)}
            onRefresh={handleRefreshAll}
          />
        )}

        {/* MAP & CARD FEED VIEW */}
        {activeTab === 'map' && (
          <div className="flex-1 flex flex-col">
            
            {/* View Mode Toggle & Sub-Header */}
            <div className="glass-panel px-4 py-3 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between z-20 gap-3">
              <div className="flex items-center space-x-3 text-xs font-semibold text-slate-300">
                {!isAdmin && (
                  <button
                    onClick={() => setActiveTab('home')}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700/80 hover:bg-slate-800 text-slate-300 hover:text-white transition flex items-center space-x-1"
                    title="Back to Homepage"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Home</span>
                  </button>
                )}
                
                <div className="flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4 text-sky-400" />
                  <span>Live Community Map Feed ({issuesData?.length || 0} Issues)</span>
                </div>
              </div>

              {/* View Switcher: Map View vs Card Feed */}
              <div className="flex items-center space-x-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 shadow-inner">
                <button
                  onClick={() => setViewMode('map')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                    viewMode === 'map' ? 'bg-sky-600 text-white shadow-md shadow-sky-600/40' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Interactive Map</span>
                </button>
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                    viewMode === 'cards' ? 'bg-sky-600 text-white shadow-md shadow-sky-600/40' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ListFilter className="w-3.5 h-3.5" />
                  <span>Card Feed</span>
                </button>
              </div>
            </div>

            {/* Render Map View or Grid Feed */}
            {viewMode === 'map' ? (
              <MapView
                issues={issuesData || []}
                onSelectIssue={(issue) => setSelectedIssue(issue)}
                isPickingLocation={isPickingLocation}
                onLocationSelected={handleLocationSelected}
                selectedLocation={selectedLocation}
                filterCategory={filterCategory}
                setFilterCategory={setFilterCategory}
                filterStatus={filterStatus}
                setFilterStatus={setFilterStatus}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
              />
            ) : (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
                <IssueList
                  issues={issuesData || []}
                  onSelectIssue={(issue) => setSelectedIssue(issue)}
                  onOpenReportModal={handleOpenReportModal}
                />
              </div>
            )}

          </div>
        )}

      </main>

      {/* Floating Action Button on Mobile (Registered Citizens Only) */}
      {user && user.role === 'citizen' && (
        <button
          onClick={handleOpenReportModal}
          className="fixed bottom-6 right-6 z-40 p-4 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-2xl shadow-emerald-500/40 hover:scale-105 transition sm:hidden"
          title="Report Issue"
        >
          <MapPin className="w-7 h-7" />
        </button>
      )}

      {/* Issue Report Form Modal */}
      <IssueFormModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        selectedLocation={selectedLocation}
        onRequestPickLocation={handleRequestPickLocation}
        onSuccess={(newIssue) => {
          handleRefreshAll();
        }}
      />

      {/* Issue Detail View Modal */}
      <IssueDetailModal
        issue={selectedIssue}
        isOpen={!!selectedIssue}
        onClose={() => setSelectedIssue(null)}
        onRefresh={handleRefreshAll}
      />

      {/* Authentication Login/Register Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

    </div>
  );
}
