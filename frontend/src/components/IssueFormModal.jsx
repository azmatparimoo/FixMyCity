import React, { useState, useEffect } from 'react';
import { X, MapPin, CheckCircle2, AlertCircle, Camera, Loader2 } from 'lucide-react';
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
      formData.append('address', address || 'Pinned Coordinates');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto font-sans">
      <div className="relative w-full max-w-lg bg-white border border-black overflow-hidden my-8 text-black">

        {/* Header */}
        <div className="px-6 py-4 border-b-2 border-amber-500 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-emerald-600 border border-black flex items-center justify-center text-white">
              <MapPin className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-lg text-emerald-700">Report Civic Issue</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-white text-black border border-black hover:bg-neutral-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-left">

          {error && (
            <div className="p-3 bg-white border border-black text-red-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Category & Priority Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-black mb-1">Issue Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-white text-sm text-black border border-black focus:border-emerald-700 focus:outline-none"
              >
                <option value="Pothole">Pothole</option>
                <option value="Streetlight">Streetlight</option>
                <option value="Garbage">Garbage Overflow</option>
                <option value="Water Leakage">Water Leakage</option>
                <option value="Road Sign">Road Sign / Traffic</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-black mb-1">Priority Level</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 bg-white text-sm text-black border border-black focus:border-emerald-700 focus:outline-none"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          {/* Issue Title */}
          <div>
            <label className="block text-xs font-bold text-black mb-1">Title *</label>
            <input
              type="text"
              placeholder="e.g. Uncollected garbage pile near main gate"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 bg-white text-sm text-black border border-black focus:border-emerald-700 focus:outline-none placeholder:text-neutral-500"
              required
            />
          </div>

          {/* Location Picker Section */}
          <div>
            <label className="block text-xs font-bold text-black mb-1">Pinned Location *</label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                placeholder="Click map to pick location"
                value={
                  selectedLocation
                    ? `Lat: ${selectedLocation.lat.toFixed(4)}, Lng: ${selectedLocation.lng.toFixed(4)}`
                    : 'Default City Pin (Auto-Tagged)'
                }
                className="flex-1 px-3 py-2 bg-neutral-100 text-xs text-black font-mono border border-black"
              />
              <button
                type="button"
                onClick={onRequestPickLocation}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white border border-black text-xs font-semibold transition-colors flex items-center gap-1.5 flex-shrink-0"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Pick on Map</span>
              </button>
            </div>
          </div>

          {/* Address / Landmark */}
          <div>
            <label className="block text-xs font-bold text-black mb-1">Address / Landmark</label>
            <input
              type="text"
              placeholder="e.g. Near Bus Stand Stop #3, Sector 14"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 bg-white text-sm text-black border border-black focus:border-emerald-700 focus:outline-none placeholder:text-neutral-500"
            />
          </div>

          {/* Detailed Description */}
          <div>
            <label className="block text-xs font-bold text-black mb-1">Description *</label>
            <textarea
              rows={3}
              placeholder="Describe the issue in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 bg-white text-sm text-black border border-black focus:border-emerald-700 focus:outline-none placeholder:text-neutral-500"
              required
            />
          </div>

          {/* Photo Upload */}
          <div>
            <label className="block text-xs font-bold text-black mb-1">Upload Photo (Optional)</label>
            {imagePreview ? (
              <div className="relative overflow-hidden border border-black h-36 bg-white">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => { setImageFile(null); setImagePreview(null); }}
                  className="absolute top-2 right-2 p-1.5 bg-white text-black border border-black hover:bg-neutral-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center p-4 border border-dashed border-black bg-white hover:bg-neutral-50 cursor-pointer transition-colors">
                <div className="w-9 h-9 bg-emerald-600 border border-black flex items-center justify-center text-white mb-2">
                  <Camera className="w-4 h-4" />
                </div>
                <span className="text-xs text-black font-semibold">Click to upload photo</span>
                <span className="text-[10px] text-neutral-600 mt-0.5">JPG, PNG, WEBP up to 10MB</span>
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
          <div className="pt-4 border-t-2 border-amber-500 flex items-center justify-start gap-3">
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm border border-black transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Report</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-white text-sm font-semibold text-black border border-black hover:bg-neutral-100 transition-colors"
            >
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
