'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { requestLoginOtp, verifyLoginOtp, getDashboardRoute } from '@/lib/auth';
import { useNotification } from '@/lib/context/NotificationContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_LENGTH = 6;

export default function LoginPage() {
  const router = useRouter();
  const { showSuccess, showError } = useNotification();
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string; otp?: string }>({});

  const validateCredentials = () => {
    const errs: { email?: string; password?: string } = {};
    if (!formData.email.trim()) errs.email = 'Email is required';
    else if (!EMAIL_REGEX.test(formData.email)) errs.email = 'Please enter a valid email';
    if (!formData.password) errs.password = 'Password is required';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateOtp = () => {
    if (!otp.trim() || otp.length !== OTP_LENGTH) {
      setFieldErrors({ otp: 'Please enter the 6-digit code from your email' });
      return false;
    }
    setFieldErrors({});
    return true;
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    if (!validateCredentials()) return;

    setLoading(true);
    try {
      const result = await requestLoginOtp(formData.email, formData.password);
      if (result.success) {
        showSuccess('Verification code sent to your email. Check your inbox.');
        setStep('otp');
        setOtp('');
      } else {
        setError(result.error || 'Invalid email or password');
        showError(result.error || 'Invalid email or password');
      }
    } catch {
      const errMsg = 'An error occurred. Please ensure the backend is running.';
      setError(errMsg);
      showError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    if (!validateOtp()) return;

    setLoading(true);
    try {
      const result = await verifyLoginOtp(formData.email, otp);
      if (result.success && result.role) {
        showSuccess('Login successful! Redirecting...');
        router.push(getDashboardRoute(result.role));
      } else {
        setError(result.error || 'Invalid verification code');
        showError(result.error || 'Invalid verification code');
      }
    } catch {
      const errMsg = 'Verification failed. Please try again.';
      setError(errMsg);
      showError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToCredentials = () => {
    setStep('credentials');
    setError('');
    setOtp('');
    setFieldErrors({});
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-[#faf7f2] to-[#f5ebe0] py-8 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md animate-scale-in">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
          <div className="p-6 sm:p-8 md:p-10">
            <Link href="/" className="flex items-center justify-center mb-6 sm:mb-8 group">
              <Image
                src="/pictures/logo.png"
                alt="Lavender Salon Logo"
                width={72}
                height={72}
                className="object-contain mix-blend-multiply transition-all duration-300 group-hover:scale-110 group-hover:drop-shadow-lg"
              />
            </Link>

            <div className="text-center mb-6 sm:mb-8 animate-slide-up" style={{ animationDelay: '0.05s' }}>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                {step === 'credentials' ? 'Welcome Back' : 'Verify Your Email'}
              </h1>
              <p className="text-gray-600 mt-2 text-sm sm:text-base">
                {step === 'credentials'
                  ? 'Sign in to your account'
                  : `We sent a 6-digit code to ${formData.email}. Enter it below.`}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm animate-fade-in">
                {error}
              </div>
            )}

            {step === 'credentials' ? (
              <form onSubmit={handleRequestOtp} className="space-y-5 sm:space-y-6">
                <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: undefined });
                    }}
                    className={`mt-1 block w-full px-4 py-3 rounded-xl border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#c9a961]/50 focus:border-[#c9a961] ${
                      fieldErrors.email ? 'border-red-400 bg-red-50/50' : 'border-gray-300 bg-gray-50/50'
                    }`}
                    placeholder="you@example.com"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                  )}
                </div>

                <div className="animate-slide-up" style={{ animationDelay: '0.15s' }}>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={(e) => {
                      setFormData({ ...formData, password: e.target.value });
                      if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: undefined });
                    }}
                    className={`mt-1 block w-full px-4 py-3 rounded-xl border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#c9a961]/50 focus:border-[#c9a961] ${
                      fieldErrors.password ? 'border-red-400 bg-red-50/50' : 'border-gray-300 bg-gray-50/50'
                    }`}
                    placeholder="••••••••"
                  />
                  {fieldErrors.password && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
                  )}
                </div>

                <div className="flex items-center justify-between animate-slide-up" style={{ animationDelay: '0.2s' }}>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-[#c9a961] focus:ring-[#c9a961] focus:ring-offset-0"
                    />
                    <span className="text-sm text-gray-600 group-hover:text-gray-800">Remember me</span>
                  </label>
                  <Link
                    href="/auth/reset-password"
                    className="text-sm font-medium text-[#8b5e3c] hover:text-[#c9a961] transition-colors duration-200"
                  >
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#8b5e3c] to-[#c9a961] hover:from-[#7a5334] hover:to-[#b8985a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c9a961] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-[#c9a961]/20 hover:shadow-xl hover:shadow-[#c9a961]/30 animate-slide-up"
                  style={{ animationDelay: '0.25s' }}
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Sending verification code...
                    </>
                  ) : (
                    'Continue'
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-5 sm:space-y-6">
                <div className="animate-slide-up">
                  <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1">
                    Verification Code
                  </label>
                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={OTP_LENGTH}
                    value={otp}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '').slice(0, OTP_LENGTH);
                      setOtp(v);
                      if (fieldErrors.otp) setFieldErrors({ ...fieldErrors, otp: undefined });
                    }}
                    className={`mt-1 block w-full px-4 py-3 rounded-xl border text-center text-2xl tracking-[0.5em] font-mono transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#c9a961]/50 focus:border-[#c9a961] ${
                      fieldErrors.otp ? 'border-red-400 bg-red-50/50' : 'border-gray-300 bg-gray-50/50'
                    }`}
                    placeholder="000000"
                    autoFocus
                  />
                  {fieldErrors.otp && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.otp}</p>
                  )}
                  <p className="mt-2 text-xs text-gray-500">Code expires in 5 minutes</p>
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length !== OTP_LENGTH}
                  className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#8b5e3c] to-[#c9a961] hover:from-[#7a5334] hover:to-[#b8985a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c9a961] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-[#c9a961]/20"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Verifying...
                    </>
                  ) : (
                    'Verify & Sign In'
                  )}
                </button>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleBackToCredentials}
                    disabled={loading}
                    className="w-full py-2 text-sm text-gray-600 hover:text-[#8b5e3c] transition-colors"
                  >
                    ← Use different email
                  </button>
                  <button
                    type="button"
                    onClick={() => requestLoginOtp(formData.email, formData.password).then((r) => {
                      if (r.success) showSuccess('New code sent! Check your email.');
                      else showError(r.error);
                    })}
                    disabled={loading}
                    className="w-full py-2 text-sm text-[#8b5e3c] hover:text-[#c9a961] transition-colors font-medium"
                  >
                    Resend verification code
                  </button>
                </div>
              </form>
            )}

            <div className="mt-6 sm:mt-8 text-center animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <p className="text-sm text-gray-600">
                Don&apos;t have an account?{' '}
                <Link href="/auth/register" className="font-semibold text-[#8b5e3c] hover:text-[#c9a961] transition-colors duration-200">
                  Sign up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
