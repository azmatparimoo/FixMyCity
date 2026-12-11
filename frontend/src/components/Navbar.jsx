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
    <header className="sticky top-0 z-50 bg-white border-b-2 border-amber-500 text-black font-sans">
      <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between">

        {/* Brand Logo */}
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => setActiveTab(isAdminView ? 'admin' : 'home')}
        >
          <img
            src="/logo.png"
            alt="FixMyCity"
            className="w-10 h-10 object-cover border border-black"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xl tracking-tight text-emerald-700">
                FixMyCity
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-white text-black border border-black">
                {isAdminView ? 'Officer Portal' : 'Civic Tracker'}
              </span>
            </div>
            <p className="text-[11px] text-neutral-700 font-medium">
              {isAdminView ? 'Municipal Officer View' : 'Issue & Waste Pickup Reporting'}
            </p>
          </div>
        </div>

        {/* Realtime Live Notification */}
        {lastNotification && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-white border border-black text-black text-xs font-medium">
            <span className="w-2 h-2 bg-emerald-600" />
            <span>{lastNotification}</span>
            <button onClick={clearNotification} className="ml-1 text-black hover:text-neutral-600 font-bold">
              x
            </button>
          </div>
        )}

        {/* Navigation Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Live Status indicator */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 bg-white border border-black text-xs text-black">
            <Radio className={`w-3.5 h-3.5 ${isConnected ? 'text-emerald-600' : 'text-neutral-500'}`} />
            <span>{isConnected ? 'Live Sync' : 'Connecting...'}</span>
          </div>

          {/* Home Nav Button - HIDDEN FOR ADMIN */}
          {!isAdminView && (
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold border border-black transition-colors flex items-center gap-1.5 ${activeTab === 'home'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-black hover:bg-neutral-100'
                }`}
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </button>
          )}

          {/* Citizen Map / Feed Toggle */}
          <button
            onClick={() => setActiveTab('map')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold border border-black transition-colors flex items-center gap-1.5 ${activeTab === 'map'
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-black hover:bg-neutral-100'
              }`}
          >
            <MapPin className={`w-4 h-4 ${activeTab === 'map' ? 'text-white' : 'text-emerald-600'}`} />
            <span>Map Feed</span>
          </button>

          {/* Admin Dashboard Button */}
          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold border border-black transition-colors flex items-center gap-1.5 ${activeTab === 'admin'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-black hover:bg-neutral-100'
                }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Admin Dashboard</span>
            </button>
          )}

          {/* Report Issue Button - ONLY VISIBLE WHEN REGISTERED AS A CITIZEN */}
          {!isAdminView && isCitizen && (
            <button
              onClick={onOpenReportModal}
              className="px-3.5 sm:px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold border border-black transition-colors flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Report Issue</span>
            </button>
          )}

          {/* User Profile / Auth Toggle */}
          {user ? (
            <div className="flex items-center gap-2 border-l border-black pl-2 sm:pl-3">
              <div className="flex flex-col text-right hidden sm:block">
                <span className="text-xs font-bold text-black">{user.name}</span>
                <span className="text-[10px] text-emerald-700 font-semibold capitalize flex items-center justify-end gap-1">
                  {isAdmin && <Shield className="w-3 h-3 text-emerald-700 inline" />}
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleSignOut}
                title="Sign Out"
                className="px-2.5 py-2 bg-white text-black border border-black hover:bg-neutral-100 transition-colors flex items-center gap-1"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline text-xs font-semibold">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold bg-white text-black border border-black hover:bg-neutral-100 transition-colors flex items-center gap-1.5"
            >
              <User className="w-4 h-4 text-emerald-600" />
              <span>Sign In</span>
            </button>
          )}

        </div>
      </div>
    </header>
  );
}
