import React from 'react';
import { Home, MapPin, PlusCircle, Shield, User, LogOut, Radio, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function Navbar({ activeTab, setActiveTab, onOpenReportModal, onOpenAuthModal }) {
  const { user, isAdmin, logout } = useAuth();
  const { isConnected, lastNotification, clearNotification } = useSocket();

  // If user is an admin OR currently on the admin tab, enforce Admin Officer layout mode
  const isAdminView = isAdmin || activeTab === 'admin';

  // Registered citizen check
  const isCitizen = user && user.role === 'citizen';

  // Handle Sign Out: Wipes session and opens the Homepage cleanly
  const handleSignOut = () => {
    logout();
    setActiveTab('home');
  };

  return (
    <header className={`sticky top-0 z-50 border-b backdrop-blur-xl transition-colors ${
      isAdminView 
        ? 'bg-slate-950/95 border-amber-500/30' 
        : 'glass-panel border-slate-800/80'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          className="flex items-center space-x-3 cursor-pointer group" 
          onClick={() => setActiveTab(isAdminView ? 'admin' : 'home')}
        >
          <img
            src="/logo.png"
            alt="FixMyCity Logo"
            className="w-10 h-10 rounded-xl object-cover shadow-lg group-hover:scale-105 transition-transform border border-sky-400/30 shadow-sky-500/20"
          />
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-black text-xl tracking-tight bg-gradient-to-r from-white via-sky-100 to-sky-400 bg-clip-text text-transparent">
                FixMyCity
              </span>
              <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                isAdminView 
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                  : 'bg-sky-500/20 text-sky-300 border-sky-500/30'
              }`}>
                {isAdminView ? 'Officer Portal' : 'Civic Tech'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">
              {isAdminView ? 'Municipal Officer Pipeline' : 'Geo-Tagged Complaint Pipeline'}
            </p>
          </div>
        </div>

        {/* Realtime Live Pulse Indicator */}
        {lastNotification && (
          <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 text-xs font-medium animate-pulse">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span>{lastNotification}</span>
            <button onClick={clearNotification} className="ml-1 text-emerald-400 hover:text-white">✕</button>
          </div>
        )}

        {/* Navigation Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Live Status indicator */}
          <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-400">
            <Radio className={`w-3.5 h-3.5 ${isConnected ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
            <span>{isConnected ? 'Live Sync' : 'Connecting...'}</span>
          </div>

          {/* Home Nav Button - HIDDEN FOR ADMIN */}
          {!isAdminView && (
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center space-x-1.5 ${
                activeTab === 'home'
                  ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30 ring-1 ring-sky-400/30'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </button>
          )}

          {/* Citizen Map / Feed Toggle */}
          <button
            onClick={() => setActiveTab('map')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center space-x-1.5 ${
              activeTab === 'map'
                ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30 ring-1 ring-sky-400/30'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span>Map Feed</span>
          </button>

          {/* Admin Dashboard Button */}
          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center space-x-1.5 ${
                activeTab === 'admin'
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30 ring-1 ring-amber-400/40'
                  : 'text-amber-400 hover:bg-amber-950/40 border border-amber-500/30'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Admin Pipeline</span>
            </button>
          )}

          {/* Report Issue Button - ONLY VISIBLE WHEN REGISTERED AS A CITIZEN */}
          {!isAdminView && isCitizen && (
            <button
              onClick={onOpenReportModal}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-emerald-500/25 transition-all flex items-center space-x-1.5 active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Report Issue</span>
            </button>
          )}

          {/* User Profile / Auth Toggle */}
          {user ? (
            <div className="flex items-center space-x-2 border-l border-slate-800 pl-2 sm:pl-3">
              <div className="flex flex-col text-right hidden sm:block">
                <span className="text-xs font-semibold text-slate-200">{user.name}</span>
                <span className="text-[10px] text-amber-400 font-medium capitalize flex items-center justify-end gap-1">
                  {isAdmin && <Shield className="w-3 h-3 text-amber-400 inline" />}
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleSignOut}
                title="Sign Out"
                className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition flex items-center gap-1"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline text-xs font-semibold">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-sky-400 border border-sky-500/30 hover:bg-sky-500/10 transition flex items-center space-x-1.5"
            >
              <User className="w-4 h-4" />
              <span>Sign In</span>
            </button>
          )}

        </div>
      </div>
    </header>
  );
}
