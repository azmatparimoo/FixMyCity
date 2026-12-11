import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, LocateFixed, Eye, CheckCircle2, Clock, AlertTriangle, XCircle, Flame } from 'lucide-react';

// Helper to create clean flat Leaflet markers without emojis
const createCustomMarkerIcon = (category, status) => {
  const isResolved = status === 'Resolved';
  const bg = isResolved ? '#059669' : '#16a34a';

  const html = `
    <div style="
      width: 30px;
      height: 30px;
      background: ${bg};
      border: 2px solid #000000;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-family: sans-serif;
      font-size: 11px;
      font-weight: 700;
    ">
      ${(category || 'I').charAt(0).toUpperCase()}
    </div>
  `;

  return L.divIcon({
    html,
    className: 'custom-leaflet-marker',
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30]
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
        () => {
          alert('Unable to retrieve location. Please grant location permissions in browser.');
        }
      );
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved':
        return (
          <span className="px-2 py-0.5 text-[11px] font-bold bg-emerald-600 text-white border border-black flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Resolved
          </span>
        );
      case 'In Progress':
        return (
          <span className="px-2 py-0.5 text-[11px] font-bold bg-white text-black border border-black flex items-center gap-1">
            <Clock className="w-3 h-3 text-emerald-600" /> In Progress
          </span>
        );
      case 'Rejected':
        return (
          <span className="px-2 py-0.5 text-[11px] font-bold bg-neutral-100 text-black border border-black flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 text-[11px] font-bold bg-white text-black border border-black flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-emerald-600" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-4.25rem)] bg-white flex flex-col font-sans text-black">

      {/* Top Floating Control Bar */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap gap-2 items-center justify-between pointer-events-auto">

        {/* Search & Category Filter */}
        <div className="bg-white p-2 flex flex-wrap gap-2 items-center border border-black max-w-3xl">
          <input
            type="text"
            placeholder="Search complaints, area..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-3 py-1.5 bg-white text-sm text-black border border-black focus:outline-none focus:border-emerald-700 w-44 sm:w-60"
          />

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-1.5 bg-white text-sm text-black border border-black focus:outline-none focus:border-emerald-700"
          >
            <option value="All">All Categories</option>
            <option value="Pothole">Pothole</option>
            <option value="Streetlight">Streetlight</option>
            <option value="Garbage">Garbage Overflow</option>
            <option value="Water Leakage">Water Leakage</option>
            <option value="Road Sign">Road Sign</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1.5 bg-white text-sm text-black border border-black focus:outline-none focus:border-emerald-700"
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
          className="bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white border border-black transition-colors flex items-center gap-2"
        >
          <LocateFixed className="w-4 h-4" />
          <span className="hidden sm:inline">My Location</span>
        </button>
      </div>

      {/* Location Picker Banner Overlay when user is selecting coordinates for new issue */}
      {isPickingLocation && (
        <div className="absolute top-20 left-4 z-30 bg-emerald-600 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 border border-black flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          <span>Click anywhere on the map to set report location.</span>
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
                <div className="p-2 max-w-xs space-y-2 text-left text-black bg-white font-sans">
                  {issue.imageUrl && (
                    <img
                      src={issue.imageUrl}
                      alt={issue.title}
                      className="w-full h-28 object-cover border border-black"
                    />
                  )}
                  <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-amber-500">
                    <span className="text-xs font-bold text-black">{issue.category}</span>
                    {getStatusBadge(issue.status)}
                  </div>
                  <h4 className="font-bold text-sm text-emerald-700 line-clamp-1">{issue.title}</h4>
                  <p className="text-xs text-neutral-700 line-clamp-2">{issue.description}</p>
                  <div className="pt-2 flex items-center justify-between border-t border-black">
                    <span className="text-[11px] text-black font-semibold flex items-center gap-1">
                      <Flame className="w-3 h-3 text-emerald-600" /> {issue.upvotes?.length || 0} Upvotes
                    </span>
                    <button
                      onClick={() => onSelectIssue(issue)}
                      className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white border border-black flex items-center gap-1"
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
            icon={createCustomMarkerIcon('New', 'Pending')}
          >
            <Popup>
              <div className="text-xs font-bold text-emerald-700 p-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>New Report Location Selected</span>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
