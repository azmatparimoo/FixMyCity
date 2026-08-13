import React, { useState, useEffect } from 'react';
import { X, User, Shield, Lock, Mail, Phone, AlertCircle, ArrowRight, CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ isOpen, onClose }) {
  const { login, register, loading, authError } = useAuth();
  
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState('citizen');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [adminSecret, setAdminSecret] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);

  // OTP Verification States
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpNotice, setOtpNotice] = useState(null);

  // Completely reset all form footprints whenever modal opens or closes
  useEffect(() => {
    resetAllFields();
  }, [isOpen]);

  const resetAllFields = () => {
    setName('');
    setEmail('');
    setPassword('');
    setPhone('');
    setAdminSecret('');
    setErrorMsg(null);
    setOtpStep(false);
    setOtpCode('');
    setOtpVerified(false);
    setOtpNotice(null);
  };

  if (!isOpen) return null;

  const handleCloseModal = () => {
    resetAllFields();
    onClose();
  };

  const handleToggleMode = (registerMode) => {
    resetAllFields();
    setIsRegister(registerMode);
  };

  const handleSendOtp = async () => {
    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address');
      return;
    }
    setErrorMsg(null);
    setSendingOtp(true);
    setOtpNotice(null);

    try {
      const res = await axios.post('/api/auth/send-otp', { email: email.trim() });
      if (res.data.success) {
        setOtpStep(true);
        setOtpNotice(res.data.message);
        if (res.data.devOtp) {
          setOtpCode(res.data.devOtp);
        }
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to send verification OTP.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpCode || otpCode.length < 6) {
      setErrorMsg('Please enter the 6-digit OTP code sent to your email');
      return;
    }
    setErrorMsg(null);
    setSendingOtp(true);

    try {
      const res = await axios.post('/api/auth/verify-otp', { email: email.trim(), otp: otpCode.trim() });
      if (res.data.success) {
        setOtpVerified(true);
        setOtpNotice('Email verified successfully! Complete registration below.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Invalid or expired OTP code.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isRegister) {
      if (!name || !email || !password) {
        setErrorMsg('Please fill in all required fields');
        return;
      }
      if (role === 'admin' && !adminSecret) {
        setErrorMsg('Admin secret passcode is required');
        return;
      }

      // Enforce Email OTP Verification for both Citizen and Admin registration
      if (!otpVerified) {
        setErrorMsg(`Please verify ${role === 'admin' ? 'admin' : 'citizen'} email via OTP before completing registration`);
        return;
      }

      const res = await register({ name, email, password, role, phone, adminSecret });
      if (res.success) {
        handleCloseModal();
      } else {
        setErrorMsg(res.message);
      }
    } else {
      if (!email || !password) {
        setErrorMsg('Please enter email and password');
        return;
      }
      const res = await login(email, password);
      if (res.success) {
        handleCloseModal();
      } else {
        setErrorMsg(res.message);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-md glass-panel rounded-2xl border border-slate-800 shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center space-x-2">
            <img src="/logo.png" alt="FixMyCity" className="w-8 h-8 rounded-lg object-cover border border-sky-400/40 shadow-sm" />
            <h3 className="font-bold text-lg text-slate-100">
              {isRegister ? 'Create Account' : 'Sign In to FixMyCity'}
            </h3>
          </div>
          <button
            onClick={handleCloseModal}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {(errorMsg || authError) && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>{errorMsg || authError}</span>
            </div>
          )}

          {otpNotice && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>{otpNotice}</span>
            </div>
          )}

          {/* Role selector on register */}
          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Select Account Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('citizen')}
                  className={`py-2 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 border ${
                    role === 'citizen'
                      ? 'bg-sky-600 text-white border-sky-400 shadow-md'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Citizen</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`py-2 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 border ${
                    role === 'admin'
                      ? 'bg-amber-600 text-white border-amber-400 shadow-md'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Municipal Admin</span>
                </button>
              </div>
            </div>
          )}

          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 text-sm text-slate-100 border border-slate-700 focus:border-sky-500 focus:outline-none"
                required
              />
            </div>
          )}

          {/* Email Address & OTP Send Button */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              {isRegister && role === 'admin' ? 'Admin Email Address *' : 'Email Address *'}
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder={isRegister && role === 'admin' ? 'admin@fixmycity.gov' : 'Email address'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-lg bg-slate-900 text-sm text-slate-100 border border-slate-700 focus:border-sky-500 focus:outline-none"
                required
                disabled={otpVerified}
              />
              {isRegister && !otpVerified && (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={sendingOtp || !email}
                  className="px-3.5 py-2 rounded-lg bg-sky-600/20 hover:bg-sky-600 text-sky-300 hover:text-white border border-sky-500/40 text-xs font-bold transition disabled:opacity-50 flex items-center gap-1.5 flex-shrink-0"
                >
                  {sendingOtp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
                  <span>{otpStep ? 'Resend OTP' : 'Send OTP'}</span>
                </button>
              )}
            </div>
          </div>

          {/* OTP Verification Input Step for Both Citizen and Admin */}
          {isRegister && otpStep && !otpVerified && (
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-sky-500/40 space-y-2">
              <label className="block text-xs font-bold text-sky-300">
                Enter 6-Digit {role === 'admin' ? 'Admin' : 'Email'} OTP *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  placeholder="e.g. 849201"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-lg bg-slate-950 text-sm text-emerald-300 font-mono tracking-widest border border-slate-700 focus:border-emerald-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={sendingOtp || !otpCode}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Verify OTP</span>
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Password *</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 text-sm text-slate-100 border border-slate-700 focus:border-sky-500 focus:outline-none"
              required
            />
          </div>

          {isRegister && role === 'admin' && (
            <div>
              <label className="block text-xs font-semibold text-amber-400 mb-1">Admin Passcode *</label>
              <input
                type="password"
                placeholder="Enter Passcode"
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 text-sm text-amber-300 border border-amber-500/40 focus:border-amber-400 focus:outline-none"
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (isRegister && !otpVerified)}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-sky-500/25 transition disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            <span>{isRegister ? 'Complete Registration' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="pt-2 text-center text-xs text-slate-400">
            {isRegister ? (
              <span>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => handleToggleMode(false)}
                  className="text-sky-400 hover:underline font-bold"
                >
                  Sign In
                </button>
              </span>
            ) : (
              <span>
                Don't have an account yet?{' '}
                <button
                  type="button"
                  onClick={() => handleToggleMode(true)}
                  className="text-sky-400 hover:underline font-bold"
                >
                  Register Now
                </button>
              </span>
            )}
          </div>

        </form>

      </div>
    </div>
  );
}
