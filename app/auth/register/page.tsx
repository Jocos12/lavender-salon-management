'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { registerApi } from '@/lib/api/auth';
import { getDashboardRoute } from '@/lib/auth';
import { useNotification } from '@/lib/context/NotificationContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9\s\-+()]{6,25}$/;

export default function RegisterPage() {
  const router = useRouter();
  const { showSuccess, showError } = useNotification();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.firstName.trim()) errs.firstName = 'First name is required';
    if (!formData.lastName.trim()) errs.lastName = 'Last name is required';
    if (!formData.email.trim()) errs.email = 'Email is required';
    else if (!EMAIL_REGEX.test(formData.email)) errs.email = 'Please enter a valid email';
    if (formData.phone.trim() && !PHONE_REGEX.test(formData.phone.trim())) {
      errs.phone = 'Please enter a valid phone number';
    }
    if (!formData.password) errs.password = 'Password is required';
    else if (formData.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await registerApi({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        password: formData.password,
      });
      showSuccess('Account created successfully! Redirecting...');
      router.push(getDashboardRoute(res.role));
    } catch (err: unknown) {
      const msg =
        err &&
        typeof err === 'object' &&
        'response' in err &&
        err.response &&
        typeof err.response === 'object' &&
        'data' in err.response &&
        err.response.data &&
        typeof err.response.data === 'object' &&
        'error' in err.response.data
          ? String((err.response.data as { error: string }).error)
          : 'This email is already in use or the server is unreachable.';
      setError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-[#faf7f2] to-[#f5ebe0] py-8 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md animate-scale-in">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
          <div className="p-6 sm:p-8 md:p-10">
            <Link href="/" className="flex items-center justify-center mb-4 sm:mb-6 group">
              <Image
                src="/pictures/logo.png"
                alt="Lavender Salon Logo"
                width={64}
                height={64}
                className="object-contain mix-blend-multiply transition-all duration-300 group-hover:scale-110"
              />
            </Link>

            <div className="text-center mb-4 sm:mb-6 animate-slide-up" style={{ animationDelay: '0.05s' }}>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Create Account</h1>
              <p className="text-gray-600 mt-1 text-sm sm:text-base">Join Lavender Salon as a customer</p>
              <p className="text-xs text-[#8b5e3c] mt-2 font-medium">Customer sign-up only</p>
            </div>

            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm animate-fade-in">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              <div className="grid grid-cols-2 gap-4 animate-slide-up" style={{ animationDelay: '0.08s' }}>
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    autoComplete="given-name"
                    value={formData.firstName}
                    onChange={(e) => {
                      setFormData({ ...formData, firstName: e.target.value });
                      clearFieldError('firstName');
                    }}
                    className={`mt-1 block w-full px-4 py-3 rounded-xl border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#c9a961]/50 ${
                      fieldErrors.firstName ? 'border-red-400 bg-red-50/50' : 'border-gray-300 bg-gray-50/50'
                    }`}
                    placeholder="John"
                  />
                  {fieldErrors.firstName && <p className="mt-1 text-xs text-red-600">{fieldErrors.firstName}</p>}
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    autoComplete="family-name"
                    value={formData.lastName}
                    onChange={(e) => {
                      setFormData({ ...formData, lastName: e.target.value });
                      clearFieldError('lastName');
                    }}
                    className={`mt-1 block w-full px-4 py-3 rounded-xl border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#c9a961]/50 ${
                      fieldErrors.lastName ? 'border-red-400 bg-red-50/50' : 'border-gray-300 bg-gray-50/50'
                    }`}
                    placeholder="Doe"
                  />
                  {fieldErrors.lastName && <p className="mt-1 text-xs text-red-600">{fieldErrors.lastName}</p>}
                </div>
              </div>

              <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    clearFieldError('email');
                  }}
                  className={`mt-1 block w-full px-4 py-3 rounded-xl border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#c9a961]/50 ${
                    fieldErrors.email ? 'border-red-400 bg-red-50/50' : 'border-gray-300 bg-gray-50/50'
                  }`}
                  placeholder="you@example.com"
                />
                {fieldErrors.email && <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>}
              </div>

              <div className="animate-slide-up" style={{ animationDelay: '0.12s' }}>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                  Phone <span className="text-gray-400">(optional)</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={(e) => {
                    setFormData({ ...formData, phone: e.target.value });
                    clearFieldError('phone');
                  }}
                  className={`mt-1 block w-full px-4 py-3 rounded-xl border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#c9a961]/50 ${
                    fieldErrors.phone ? 'border-red-400 bg-red-50/50' : 'border-gray-300 bg-gray-50/50'
                  }`}
                  placeholder="+1 234 567 8900"
                />
                {fieldErrors.phone && <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>}
              </div>

              <div className="animate-slide-up" style={{ animationDelay: '0.14s' }}>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Password <span className="text-gray-400">(min. 6 characters)</span>
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={(e) => {
                    setFormData({ ...formData, password: e.target.value });
                    clearFieldError('password');
                  }}
                  className={`mt-1 block w-full px-4 py-3 rounded-xl border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#c9a961]/50 ${
                    fieldErrors.password ? 'border-red-400 bg-red-50/50' : 'border-gray-300 bg-gray-50/50'
                  }`}
                  placeholder="••••••••"
                />
                {fieldErrors.password && <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>}
              </div>

              <div className="animate-slide-up" style={{ animationDelay: '0.16s' }}>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={(e) => {
                    setFormData({ ...formData, confirmPassword: e.target.value });
                    clearFieldError('confirmPassword');
                  }}
                  className={`mt-1 block w-full px-4 py-3 rounded-xl border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#c9a961]/50 ${
                    fieldErrors.confirmPassword ? 'border-red-400 bg-red-50/50' : 'border-gray-300 bg-gray-50/50'
                  }`}
                  placeholder="••••••••"
                />
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.confirmPassword}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#8b5e3c] to-[#c9a961] hover:from-[#7a5334] hover:to-[#b8985a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c9a961] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-[#c9a961]/20 hover:shadow-xl animate-slide-up"
                style={{ animationDelay: '0.2s' }}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Creating account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            <div className="mt-5 sm:mt-6 text-center animate-slide-up" style={{ animationDelay: '0.25s' }}>
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link href="/auth/login" className="font-semibold text-[#8b5e3c] hover:text-[#c9a961] transition-colors duration-200">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
