import React, { useState, useEffect } from 'react';
import { X, User, Shield, Mail, AlertCircle, ArrowRight, CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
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
        setOtpNotice('Email verified successfully. Complete registration below.');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto font-sans">
      <div className="relative w-full max-w-md bg-white border border-black overflow-hidden my-8 text-black">

        {/* Header */}
        <div className="px-6 py-4 border-b-2 border-amber-500 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="FixMyCity"
              className="w-8 h-8 object-cover border border-black"
            />
            <h3 className="font-bold text-lg text-emerald-700">
              {isRegister ? 'Create Account' : 'Sign In to FixMyCity'}
            </h3>
          </div>
          <button
            onClick={handleCloseModal}
            className="p-1.5 bg-white text-black border border-black hover:bg-neutral-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-left">

          {(errorMsg || authError) && (
            <div className="p-3 bg-white border border-black text-red-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" />
              <span>{errorMsg || authError}</span>
            </div>
          )}

          {otpNotice && (
            <div className="p-3 bg-white border border-black text-emerald-700 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{otpNotice}</span>
            </div>
          )}

          {/* Role selector on register */}
          {isRegister && (
            <div>
              <label className="block text-xs font-bold text-black mb-1.5">Select Account Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('citizen')}
                  className={`py-2 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 border border-black ${role === 'citizen'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-black hover:bg-neutral-100'
                    }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Citizen</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`py-2 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 border border-black ${role === 'admin'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-black hover:bg-neutral-100'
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
              <label className="block text-xs font-bold text-black mb-1">Full Name *</label>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 bg-white text-sm text-black border border-black focus:outline-none focus:border-emerald-700"
                required
              />
            </div>
          )}

          {/* Email Address & OTP Send Button */}
          <div>
            <label className="block text-xs font-bold text-black mb-1">
              {isRegister && role === 'admin' ? 'Admin Email Address *' : 'Email Address *'}
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder={isRegister && role === 'admin' ? 'admin@fixmycity.gov' : 'Email address'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 px-3.5 py-2 bg-white text-sm text-black border border-black focus:outline-none focus:border-emerald-700 disabled:bg-neutral-100"
                required
                disabled={otpVerified}
              />
              {isRegister && !otpVerified && (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={sendingOtp || !email}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white border border-black text-xs font-semibold transition-colors disabled:opacity-50 flex items-center gap-1.5 flex-shrink-0"
                >
                  {sendingOtp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
                  <span>{otpStep ? 'Resend OTP' : 'Send OTP'}</span>
                </button>
              )}
            </div>
          </div>

          {/* OTP Verification Input Step for Both Citizen and Admin */}
          {isRegister && otpStep && !otpVerified && (
            <div className="p-3.5 bg-white border border-black space-y-2">
              <label className="block text-xs font-bold text-emerald-700">
                Enter 6-Digit {role === 'admin' ? 'Admin' : 'Email'} OTP *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  placeholder="849201"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="flex-1 px-3.5 py-2 bg-white text-sm text-black font-mono tracking-widest border border-black focus:outline-none focus:border-emerald-700"
                />
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={sendingOtp || !otpCode}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white border border-black text-xs font-semibold transition-colors disabled:opacity-50 flex items-center gap-1"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Verify OTP</span>
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-black mb-1">Password *</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2 bg-white text-sm text-black border border-black focus:outline-none focus:border-emerald-700"
              required
            />
          </div>

          {isRegister && role === 'admin' && (
            <div>
              <label className="block text-xs font-bold text-black mb-1">Admin Passcode *</label>
              <input
                type="password"
                placeholder="Enter Passcode"
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
                className="w-full px-3.5 py-2 bg-white text-sm text-black border border-black focus:outline-none focus:border-emerald-700"
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (isRegister && !otpVerified)}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm border border-black transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span>{isRegister ? 'Complete Registration' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="pt-3 border-t border-amber-500 text-left text-xs text-neutral-700">
            {isRegister ? (
              <span>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => handleToggleMode(false)}
                  className="text-emerald-700 hover:underline font-bold"
                >
                  Sign In
                </button>
              </span>
            ) : (
              <span>
                Don&apos;t have an account yet?{' '}
                <button
                  type="button"
                  onClick={() => handleToggleMode(true)}
                  className="text-emerald-700 hover:underline font-bold"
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
