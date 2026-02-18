'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaArrowLeft, FaSave, FaUser, FaEnvelope, FaPhone, FaClock, FaKey } from 'react-icons/fa';
import { createUser } from '@/lib/api/adminUsers';
import { useNotification } from '@/lib/context/NotificationContext';

export default function AddCashierPage() {
  const router = useRouter();
  const { showSuccess, showError } = useNotification();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    temporaryPassword: '',
    shift: 'MORNING',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
        role: 'cashier',
        shift: formData.shift,
      });
      showSuccess('Cashier created! Welcome email sent.');
      router.push('/dashboard/admin/users');
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err && err.response && typeof err.response === 'object' && (err.response.data as { error?: string })?.error;
      showError(msg ? String(msg) : 'Failed to create cashier');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="space-y-6">
      <div>
        <button onClick={() => router.push('/dashboard/admin/users/add')} className="flex items-center gap-2 text-gray-600 hover:text-[#8b5e3c] mb-4 transition-colors">
          <FaArrowLeft />
          <span>Back to Role Selection</span>
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Add New Cashier</h1>
        <p className="text-gray-600 mt-1">Fill in the cashier details. A welcome email with a password setup link will be sent.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                <FaUser className="inline mr-2" /> First Name *
              </label>
              <input type="text" id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c9a961]" placeholder="First name" />
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">Last Name *</label>
              <input type="text" id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c9a961]" placeholder="Last name" />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              <FaEnvelope className="inline mr-2" /> Email Address *
            </label>
            <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c9a961]" placeholder="cashier@lavender.com" />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              <FaPhone className="inline mr-2" /> Phone Number
            </label>
            <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c9a961]" placeholder="+1 234-567-8900" />
          </div>

          <div>
            <label htmlFor="temporaryPassword" className="block text-sm font-medium text-gray-700 mb-2">
              <FaKey className="inline mr-2" /> Temporary Password *
            </label>
            <input type="password" id="temporaryPassword" name="temporaryPassword" value={formData.temporaryPassword} onChange={handleChange} required minLength={6} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c9a961]" placeholder="Min. 6 characters" />
          </div>

          <div>
            <label htmlFor="shift" className="block text-sm font-medium text-gray-700 mb-2">
              <FaClock className="inline mr-2" /> Work Shift
            </label>
            <select id="shift" name="shift" value={formData.shift} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c9a961]">
              <option value="MORNING">Morning (8:00 AM - 4:00 PM)</option>
              <option value="AFTERNOON">Afternoon (12:00 PM - 8:00 PM)</option>
              <option value="EVENING">Evening (4:00 PM - 12:00 AM)</option>
            </select>
          </div>

          <div className="flex gap-4 pt-4">
            <button type="submit" disabled={loading} className="flex items-center gap-2 bg-gradient-to-r from-[#8b5e3c] to-[#c9a961] text-white px-6 py-3 rounded-xl hover:shadow-lg transition-colors disabled:opacity-60">
              <FaSave />
              {loading ? 'Creating...' : 'Create Cashier'}
            </button>
            <button type="button" onClick={() => router.push('/dashboard/admin/users')} className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
