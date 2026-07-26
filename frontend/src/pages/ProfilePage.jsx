import React, { useState } from 'react';
import { User, Lock, Mail, MapPin, Shield, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [location, setLocation] = useState(user?.location || '');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const payload = { name, location };
      if (password.trim()) {
        payload.password = password;
      }
      await updateProfile(payload);
      setSuccessMsg('Profile and delivery location updated successfully!');
      setPassword('');
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-8 pb-16">
      
      {/* Header */}
      <div className="border-b border-white/10 pb-4">
        <h1 className="text-3xl font-heading font-extrabold text-white">Account Settings & Delivery Location</h1>
        <p className="text-xs text-gray-400">Manage your profile details, default shipping destination, and security</p>
      </div>

      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
        
        {/* User Badge Info */}
        <div className="flex items-center space-x-4 p-4 rounded-2xl bg-white/5 border border-white/5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#FF6B00] to-[#FF9E43] text-black font-extrabold text-xl flex items-center justify-center shadow-[0_0_20px_rgba(255,107,0,0.4)]">
            {user?.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-white font-bold text-lg">{user?.name}</h2>
              <span className="px-2 py-0.5 rounded bg-[#FF6B00]/20 text-[#FF6B00] text-[10px] uppercase tracking-wider font-extrabold border border-[#FF6B00]/30">
                {user?.role}
              </span>
            </div>
            <p className="text-xs text-gray-400 flex items-center space-x-1 mt-0.5">
              <Mail className="w-3.5 h-3.5 text-gray-400" />
              <span>{user?.email}</span>
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Email Read-only */}
          <div>
            <label className="text-xs font-semibold text-gray-400 block mb-1">Email Address (Immutable)</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-gray-500" />
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-gray-400 cursor-not-allowed"
              />
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="text-xs font-semibold text-gray-200 block mb-1">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3.5 top-3.5 text-gray-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:border-[#FF6B00] outline-none"
              />
            </div>
          </div>

          {/* Default Delivery Location / Address */}
          <div>
            <label className="text-xs font-semibold text-gray-200 block mb-1 flex items-center justify-between">
              <span>Saved Delivery Location / Address</span>
              <span className="text-[10px] text-[#FF6B00] font-bold">Auto-fills during checkout</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3.5 top-3.5 text-[#FF6B00]" />
              <textarea
                rows={3}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter your default street address, city, state, and zip code..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:border-[#FF6B00] outline-none resize-none"
              />
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="text-xs font-semibold text-gray-200 block mb-1">
              New Password <span className="text-gray-500 font-normal">(Leave blank to keep unchanged)</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                minLength={6}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:border-[#FF6B00] outline-none"
              />
            </div>
          </div>

          {/* Feedback Alerts */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center space-x-2">
              <Check className="w-4 h-4" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8800] text-black font-extrabold text-sm shadow-[0_0_20px_rgba(255,107,0,0.5)] hover:shadow-[0_0_30px_rgba(255,107,0,0.8)] transition-all"
          >
            {saving ? 'Saving Profile & Location...' : 'Save Profile Changes'}
          </button>

        </form>

      </div>

    </div>
  );
}
