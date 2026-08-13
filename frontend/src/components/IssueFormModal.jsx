import React, { useState, useEffect } from 'react';
import { X, Upload, MapPin, CheckCircle2, AlertCircle, Camera, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function IssueFormModal({
  isOpen,
  onClose,
  selectedLocation,
  onRequestPickLocation,
  onSuccess
}) {
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Pothole');
  const [priority, setPriority] = useState('Medium');
  const [address, setAddress] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reporterName, setReporterName] = useState(user?.name || '');

  useEffect(() => {
    if (selectedLocation) {
      setAddress(`Lat: ${selectedLocation.lat.toFixed(4)}, Lng: ${selectedLocation.lng.toFixed(4)}`);
    }
  }, [selectedLocation]);

  if (!isOpen) return null;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('Image file size must be less than 10MB');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a title for the issue');
      return;
    }
    if (!description.trim()) {
      setError('Please provide a description');
      return;
    }

    // Default location fallback if not picked on map
    const loc = selectedLocation || { lat: 28.6139, lng: 77.209 };

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('category', category);
      formData.append('priority', priority);
      formData.append('lat', loc.lat);
      formData.append('lng', loc.lng);
      formData.append('address', address || 'Geo-Tagged Coordinates');
      if (reporterName) formData.append('reporterName', reporterName);

      if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await axios.post('/api/issues', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        if (onSuccess) onSuccess(res.data.data);
        onClose();
        // Reset form
        setTitle('');
        setDescription('');
        setImageFile(null);
        setImagePreview(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit issue report.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg glass-panel rounded-2xl border border-slate-800 shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 flex items-center justify-center border border-sky-500/30">
              <MapPin className="w-5 h-5 text-sky-400" />
            </div>
            <h3 className="font-bold text-lg text-slate-100">Report Civic Issue</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Category & Priority Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Issue Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 text-sm text-slate-200 border border-slate-700 focus:border-sky-500 focus:outline-none"
              >
                <option value="Pothole">🕳️ Pothole</option>
                <option value="Streetlight">💡 Streetlight</option>
                <option value="Garbage">🗑️ Garbage Overflow</option>
                <option value="Water Leakage">💧 Water Leakage</option>
                <option value="Road Sign">🚧 Road Sign / Traffic</option>
                <option value="Other">📍 Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Priority Level</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 text-sm text-slate-200 border border-slate-700 focus:border-sky-500 focus:outline-none"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent 🔥</option>
              </select>
            </div>
          </div>

          {/* Issue Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Title *</label>
            <input
              type="text"
              placeholder="e.g. Deep pothole causing heavy traffic delay"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 text-sm text-slate-100 border border-slate-700 focus:border-sky-500 focus:outline-none placeholder:text-slate-500"
              required
            />
          </div>

          {/* Location Picker Section */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Geo-Tagged Location *</label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                placeholder="Click map to pick location or auto-tagged"
                value={selectedLocation ? `Lat: ${selectedLocation.lat.toFixed(4)}, Lng: ${selectedLocation.lng.toFixed(4)}` : 'Default City Pin (Auto-Tagged)'}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-900/80 text-xs text-sky-300 font-mono border border-slate-700"
              />
              <button
                type="button"
                onClick={onRequestPickLocation}
                className="px-3 py-2 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 border border-sky-500/40 text-xs font-bold transition flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Pick on Map</span>
              </button>
            </div>
          </div>

          {/* Address / Landmark */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Address / Landmark</label>
            <input
              type="text"
              placeholder="e.g. Near Bus Stand Stop #3, Sector 14"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 text-sm text-slate-100 border border-slate-700 focus:border-sky-500 focus:outline-none placeholder:text-slate-500"
            />
          </div>

          {/* Detailed Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description *</label>
            <textarea
              rows={3}
              placeholder="Describe the complaint in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 text-sm text-slate-100 border border-slate-700 focus:border-sky-500 focus:outline-none placeholder:text-slate-500"
              required
            />
          </div>

          {/* Photo Upload via Multer */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Upload Photo Evidence (Optional)</label>
            {imagePreview ? (
              <div className="relative rounded-lg overflow-hidden border border-slate-700 h-36">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => { setImageFile(null); setImagePreview(null); }}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/80 text-rose-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-slate-700 bg-slate-900/40 hover:bg-slate-900 cursor-pointer transition">
                <Camera className="w-8 h-8 text-slate-400 mb-1" />
                <span className="text-xs text-slate-300 font-semibold">Click to upload photo evidence</span>
                <span className="text-[10px] text-slate-500">JPG, PNG, WEBP up to 10MB</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Submit Action */}
          <div className="pt-2 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-sky-500/25 transition disabled:opacity-50 flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Complaint</span>
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
