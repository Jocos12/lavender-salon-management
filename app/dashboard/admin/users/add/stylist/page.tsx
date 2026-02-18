'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaArrowLeft, FaSave, FaUser, FaEnvelope, FaPhone, FaVenusMars, FaStar, FaKey } from 'react-icons/fa';
import { createUser } from '@/lib/api/adminUsers';
import { useNotification } from '@/lib/context/NotificationContext';

export default function AddStylistPage() {
  const router = useRouter();
  const { showSuccess, showError } = useNotification();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    temporaryPassword: '',
    shift: 'MORNING' as string,
    specialty: [] as string[],
  });
  const [loading, setLoading] = useState(false);

  const specialtyOptions = [
    'Hair Styling',
    'Hair Coloring',
    'Bridal',
    'Makeup',
    'Manicure',
    'Pedicure',
    'Facial',
    'Massage',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.specialty.length === 0) {
      showError('Please select at least one specialty');
      return;
    }
    if (!formData.temporaryPassword || formData.temporaryPassword.length < 6) {
      showError('Temporary password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await createUser({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone || undefined,
        temporaryPassword: formData.temporaryPassword,
        role: 'stylist',
        shift: formData.shift,
        specialties: formData.specialty,
      });
      showSuccess('Stylist created! Welcome email sent.');
      router.push('/dashboard/admin/users');
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err && err.response && typeof err.response === 'object' && (err.response.data as { error?: string })?.error;
      showError(msg ? String(msg) : 'Failed to create stylist');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSpecialtyToggle = (specialty: string) => {
    setFormData({
      ...formData,
      specialty: formData.specialty.includes(specialty)
        ? formData.specialty.filter(s => s !== specialty)
        : [...formData.specialty, specialty],
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <button
          onClick={() => router.push('/dashboard/admin/users/add')}
          className="flex items-center gap-2 text-gray-600 hover:text-[#3d2817] mb-4 transition-colors"
        >
          <FaArrowLeft />
          <span>Back to Role Selection</span>
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Add New Stylist</h1>
        <p className="text-gray-600 mt-1">Fill in the stylist details below</p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                <FaUser className="inline mr-2" /> First Name *
              </label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c9a961]"
                placeholder="First name"
              />
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">Last Name *</label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c9a961]"
                placeholder="Last name"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              <FaEnvelope className="inline mr-2" />
              Email Address *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a961]"
              placeholder="stylist@lavender.com"
            />
          </div>

          {/* Phone */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              <FaPhone className="inline mr-2" />
              Phone Number
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c9a961]"
              placeholder="+1 234-567-8900"
            />
          </div>

          {/* Shift */}
          <div>
            <label htmlFor="shift" className="block text-sm font-medium text-gray-700 mb-2">Shift</label>
            <select
              id="shift"
              name="shift"
              value={formData.shift}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c9a961]"
            >
              <option value="MORNING">Morning</option>
              <option value="AFTERNOON">Afternoon</option>
              <option value="EVENING">Evening</option>
            </select>
          </div>

          {/* Temporary Password */}
          <div>
            <label htmlFor="temporaryPassword" className="block text-sm font-medium text-gray-700 mb-2">
              <FaKey className="inline mr-2" /> Temporary Password *
            </label>
            <input
              type="password"
              id="temporaryPassword"
              name="temporaryPassword"
              value={formData.temporaryPassword}
              onChange={handleChange}
              required
              minLength={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c9a961]"
              placeholder="Min. 6 characters"
            />
          </div>

          {/* Specialty */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FaStar className="inline mr-2" />
              Specialties *
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {specialtyOptions.map((specialty) => (
                <button
                  key={specialty}
                  type="button"
                  onClick={() => handleSpecialtyToggle(specialty)}
                  className={`px-4 py-2 rounded-lg border-2 transition-all ${
                    formData.specialty.includes(specialty)
                      ? 'bg-[#c9a961] border-[#c9a961] text-white'
                      : 'border-gray-300 hover:border-[#c9a961]'
                  }`}
                >
                  {specialty}
                </button>
              ))}
            </div>
            {formData.specialty.length === 0 && (
              <p className="text-sm text-red-500 mt-2">Please select at least one specialty</p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={formData.specialty.length === 0 || loading}
              className="flex items-center gap-2 bg-gradient-to-r from-[#8b5e3c] to-[#c9a961] text-white px-6 py-3 rounded-xl hover:shadow-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <FaSave />
              {loading ? 'Creating...' : 'Create Stylist'}
            </button>
            <button
              type="button"
              onClick={() => router.push('/dashboard/admin/users')}
              className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
