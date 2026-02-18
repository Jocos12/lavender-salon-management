'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setEmailError('');
    if (!email.trim()) {
      setEmailError('Email is required');
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      setEmailError('Please enter a valid email');
      return;
    }

    setLoading(true);
    try {
      // TODO: Integrate with backend password reset API when available
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setSubmitted(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-[#faf7f2] to-[#f5ebe0] py-8 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md animate-scale-in">
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 p-6 sm:p-8 md:p-10 text-center">
            <div className="mb-6 flex justify-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#c9a961]/20 to-[#8b5e3c]/20 flex items-center justify-center animate-scale-in">
                <svg className="w-10 h-10 text-[#8b5e3c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">Check Your Email</h1>
            <p className="text-gray-600 mb-6 text-sm sm:text-base">
              We&apos;ve sent password reset instructions to <strong className="text-[#8b5e3c]">{email}</strong>
            </p>
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-[#8b5e3c] to-[#c9a961] hover:from-[#7a5334] hover:to-[#b8985a] transition-all duration-300 shadow-lg shadow-[#c9a961]/20 hover:shadow-xl"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
                className="object-contain mix-blend-multiply transition-all duration-300 group-hover:scale-110"
              />
            </Link>

            <div className="text-center mb-6 sm:mb-8 animate-slide-up" style={{ animationDelay: '0.05s' }}>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Reset Password</h1>
              <p className="text-gray-600 mt-2 text-sm sm:text-base">
                Enter your email and we&apos;ll send you instructions to reset your password
              </p>
            </div>

            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm animate-fade-in">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError('');
                  }}
                  className={`mt-1 block w-full px-4 py-3 rounded-xl border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#c9a961]/50 focus:border-[#c9a961] ${
                    emailError ? 'border-red-400 bg-red-50/50' : 'border-gray-300 bg-gray-50/50'
                  }`}
                  placeholder="you@example.com"
                />
                {emailError && <p className="mt-1 text-xs text-red-600">{emailError}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#8b5e3c] to-[#c9a961] hover:from-[#7a5334] hover:to-[#b8985a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c9a961] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-[#c9a961]/20 hover:shadow-xl animate-slide-up"
                style={{ animationDelay: '0.15s' }}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Sending...
                  </>
                ) : (
                  'Send Reset Instructions'
                )}
              </button>
            </form>

            <div className="mt-6 sm:mt-8 text-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Link
                href="/auth/login"
                className="text-sm font-semibold text-[#8b5e3c] hover:text-[#c9a961] transition-colors duration-200"
              >
                ← Back to Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
