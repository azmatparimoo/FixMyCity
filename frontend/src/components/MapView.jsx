import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, LocateFixed, Eye, Filter, CheckCircle2, Clock, AlertTriangle, XCircle, Flame } from 'lucide-react';

// Helper to create custom HTML markers with color coding by Category and Status
const createCustomMarkerIcon = (category, status) => {
  let bgColor = 'bg-amber-500';
  let ringColor = 'ring-amber-400';
  let symbol = '⚠️';

  switch (category) {
    case 'Pothole':
      bgColor = 'bg-amber-600';
      symbol = '🕳️';
      break;
    case 'Streetlight':
      bgColor = 'bg-yellow-500';
      symbol = '💡';
      break;
    case 'Garbage':
      bgColor = 'bg-rose-600';
      symbol = '🗑️';
      break;
    case 'Water Leakage':
      bgColor = 'bg-sky-500';
      symbol = '💧';
      break;
    case 'Road Sign':
      bgColor = 'bg-indigo-600';
      symbol = '🚧';
      break;
    default:
      bgColor = 'bg-purple-600';
      symbol = '📍';
  }

  if (status === 'Resolved') {
    bgColor = 'bg-emerald-500';
    ringColor = 'ring-emerald-400';
  } else if (status === 'In Progress') {
    bgColor = 'bg-blue-500';
    ringColor = 'ring-blue-400';
  } else if (status === 'Rejected') {
    bgColor = 'bg-slate-600';
    ringColor = 'ring-slate-500';
  }

  const html = `
    <div class="custom-marker-pin ${bgColor} ring-4 ${ringColor}/40">
      <span style="font-size: 16px;">${symbol}</span>
    </div>
  `;

  return L.divIcon({
    html: html,
    className: 'custom-leaflet-marker',
    iconSize: [38, 38],
    iconAnchor: [19, 38],
    popupAnchor: [0, -38]
  });
};

// Component to handle map clicks for picking geolocation when reporting
function LocationPickerHandler({ isPickingLocation, onLocationSelected }) {
  useMapEvents({
    click(e) {
      if (isPickingLocation && onLocationSelected) {
        onLocationSelected({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    }
  });
  return null;
}

// Controller component to re-center map smoothly
function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 14, { duration: 1.2 });
    }
  }, [center, map]);
  return null;
}

export default function MapView({
  issues = [],
  onSelectIssue,
  isPickingLocation,
  onLocationSelected,
  selectedLocation,
  filterCategory,
  setFilterCategory,
  filterStatus,
  setFilterStatus,
  searchQuery,
  setSearchQuery
}) {
  // Default map view centered on Delhi / India center, or first issue coordinates
  const [mapCenter, setMapCenter] = useState([28.6139, 77.209]);

  useEffect(() => {
    if (issues.length > 0 && issues[0]?.location?.coordinates) {
      const [lng, lat] = issues[0].location.coordinates;
      if (lat && lng) {
        setMapCenter([lat, lng]);
      }
    }
  }, [issues]);

  // Geolocation trigger
  const handleLocateMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newCenter = [pos.coords.latitude, pos.coords.longitude];
          setMapCenter(newCenter);
          if (isPickingLocation && onLocationSelected) {
            onLocationSelected({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          }
        },
        (err) => {
          alert('Unable to retrieve location. Please grant location permissions in browser.');
        }
      );
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Resolved</span>;
      case 'In Progress':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1"><Clock className="w-3 h-3 animate-spin" /> In Progress</span>;
      case 'Rejected':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-500/20 text-slate-400 border border-slate-500/30 flex items-center gap-1"><XCircle className="w-3 h-3" /> Rejected</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Pending</span>;
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-4.25rem)] bg-slate-950 flex flex-col">
      
      {/* Top Floating Control Bar */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap gap-2 items-center justify-between pointer-events-auto">
        
        {/* Search & Category Filter */}
        <div className="glass-panel p-2 rounded-xl flex flex-wrap gap-2 items-center shadow-2xl border border-white/10 max-w-3xl">
          <input
            type="text"
            placeholder="Search complaints, area..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-900/90 text-sm text-slate-100 border border-slate-700/60 focus:outline-none focus:border-sky-500 w-44 sm:w-60"
          />

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-900/90 text-sm text-slate-200 border border-slate-700/60 focus:outline-none focus:border-sky-500"
          >
            <option value="All">All Categories</option>
            <option value="Pothole">🕳️ Pothole</option>
            <option value="Streetlight">💡 Streetlight</option>
            <option value="Garbage">🗑️ Garbage Overflow</option>
            <option value="Water Leakage">💧 Water Leakage</option>
            <option value="Road Sign">🚧 Road Sign</option>
            <option value="Other">📍 Other</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-900/90 text-sm text-slate-200 border border-slate-700/60 focus:outline-none focus:border-sky-500"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        {/* Locate Me Action Button */}
        <button
          onClick={handleLocateMe}
          className="glass-panel px-3.5 py-2 rounded-xl text-xs font-bold text-sky-400 border border-sky-500/30 hover:bg-sky-500/20 shadow-xl transition flex items-center space-x-2"
        >
          <LocateFixed className="w-4 h-4 text-sky-400" />
          <span className="hidden sm:inline">My Location</span>
        </button>
      </div>

      {/* Location Picker Banner Overlay when user is selecting coordinates for new issue */}
      {isPickingLocation && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold text-sm px-6 py-2.5 rounded-full shadow-2xl animate-bounce flex items-center space-x-2">
          <MapPin className="w-5 h-5 animate-pulse" />
          <span>Click anywhere on the map to set complaint location!</span>
        </div>
      )}

      {/* Leaflet OpenStreetMap Container */}
      <MapContainer
        center={mapCenter}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <MapRecenter center={mapCenter} />
        <LocationPickerHandler
          isPickingLocation={isPickingLocation}
          onLocationSelected={onLocationSelected}
        />

        {/* OpenStreetMap Free Tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Render Issue Markers */}
        {issues.map((issue) => {
          const coordinates = issue.location?.coordinates;
          if (!coordinates || coordinates.length < 2) return null;
          const [lng, lat] = coordinates;

          return (
            <Marker
              key={issue._id}
              position={[lat, lng]}
              icon={createCustomMarkerIcon(issue.category, issue.status)}
            >
              <Popup>
                <div className="p-2 max-w-xs space-y-2">
                  {issue.imageUrl && (
                    <img
                      src={issue.imageUrl.startsWith('/') ? issue.imageUrl : issue.imageUrl}
                      alt={issue.title}
                      className="w-full h-28 object-cover rounded-lg border border-slate-700"
                    />
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-sky-400">{issue.category}</span>
                    {getStatusBadge(issue.status)}
                  </div>
                  <h4 className="font-bold text-sm text-slate-100 line-clamp-1">{issue.title}</h4>
                  <p className="text-xs text-slate-300 line-clamp-2">{issue.description}</p>
                  <div className="pt-2 flex items-center justify-between border-t border-slate-800">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Flame className="w-3 h-3 text-orange-400" /> {issue.upvotes?.length || 0} Upvotes
                    </span>
                    <button
                      onClick={() => onSelectIssue(issue)}
                      className="px-2.5 py-1 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded flex items-center space-x-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Selected Picked Location Marker */}
        {selectedLocation && (
          <Marker
            position={[selectedLocation.lat, selectedLocation.lng]}
            icon={createCustomMarkerIcon('Other', 'Pending')}
          >
            <Popup>
              <div className="text-xs font-bold text-amber-400 p-1">
                📍 New Report Location Selected
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
