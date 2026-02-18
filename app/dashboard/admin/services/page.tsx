'use client';

import React, { useEffect, useState } from 'react';
import {
  FaTasks,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSpinner,
  FaTimes,
  FaCheck,
  FaExclamationCircle,
} from 'react-icons/fa';
import PageHeader from '@/components/shared/PageHeader';
import {
  fetchServices,
  createService,
  updateService,
  deleteService,
  ServiceDto,
} from '@/lib/api/services';
import { useNotification } from '@/lib/context/NotificationContext';
import { useTheme } from '@/lib/context/ThemeContext';

export default function AdminServicesPage() {
  const { showSuccess, showError } = useNotification();
  const { theme } = useTheme();

  const isDark = theme === 'dark';
  const cardBg = isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';
  const textPrimary = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-600';
  const inputBg = isDark ? 'bg-gray-700 text-white border-gray-600' : 'bg-white text-gray-900 border-gray-300';
  const bgHover = isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50';

  const [services, setServices] = useState<ServiceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceDto | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    duration: '',
    category: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const loadServices = async () => {
    setLoading(true);
    try {
      const data = await fetchServices();
      setServices(data || []);
      showSuccess('Services loaded successfully!');
    } catch {
      showError('Failed to load services. Please try again.');
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const filteredServices = services.filter((s) => {
    const matchesSearch =
      searchQuery === '' ||
      (typeof s.name === 'string' && s.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (typeof s.description === 'string' && s.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory =
      filterCategory === 'all' ||
      (s.category && String(s.category).toLowerCase() === filterCategory.toLowerCase());
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(
    new Set(services.map((s) => (s.category ? String(s.category) : '')).filter(Boolean))
  );

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name?.trim()) newErrors.name = 'Name is required';
    if (!formData.description?.trim()) newErrors.description = 'Description is required';
    const price = parseFloat(formData.price);
    if (isNaN(price) || price < 0) newErrors.price = 'Valid price is required';
    const duration = parseInt(formData.duration, 10);
    if (isNaN(duration) || duration < 0) newErrors.duration = 'Valid duration (minutes) is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', price: '', duration: '', category: '' });
    setErrors({});
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      setIsSubmitting(true);
      const created = await createService({
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        duration: parseInt(formData.duration, 10),
        category: formData.category.trim() || undefined,
      });
      setServices((prev) => [...prev, created]);
      setShowAddModal(false);
      resetForm();
      showSuccess(`Service "${String(created.name)}" added successfully!`);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err && err.response && typeof err.response === 'object'
          ? (err.response.data as { error?: string })?.error
          : null;
      showError(msg ? String(msg) : 'Failed to add service. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditService = (s: ServiceDto) => {
    setSelectedService(s);
    setFormData({
      name: String(s.name || ''),
      description: String(s.description || ''),
      price: String(s.price ?? ''),
      duration: String(s.duration ?? ''),
      category: String(s.category || ''),
    });
    setShowEditModal(true);
  };

  const handleUpdateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !selectedService?.id) return;
    try {
      setIsSubmitting(true);
      const updated = await updateService(selectedService.id, {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        duration: parseInt(formData.duration, 10),
        category: formData.category.trim() || undefined,
      });
      setServices((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      setShowEditModal(false);
      setSelectedService(null);
      resetForm();
      showSuccess(`Service updated successfully!`);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err && err.response && typeof err.response === 'object'
          ? (err.response.data as { error?: string })?.error
          : null;
      showError(msg ? String(msg) : 'Failed to update service. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteService = async () => {
    if (!selectedService?.id) return;
    try {
      setIsSubmitting(true);
      await deleteService(selectedService.id);
      setServices((prev) => prev.filter((s) => s.id !== selectedService.id));
      setShowDeleteConfirm(false);
      setSelectedService(null);
      showSuccess('Service deleted successfully!');
    } catch {
      showError('Failed to delete service. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <PageHeader
        title="Services & Pricing"
        description="Manage salon services, pricing, and durations"
      />

      <div className={`${cardBg} border rounded-2xl p-6 space-y-4`}>
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <div className="flex flex-wrap gap-4 flex-1 w-full sm:max-w-2xl">
            <input
              type="text"
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`flex-1 min-w-[200px] px-4 py-3 rounded-xl border ${inputBg}`}
            />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className={`px-4 py-3 rounded-xl border ${inputBg} font-medium cursor-pointer`}
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white font-bold hover:shadow-lg transition-all flex items-center gap-2"
          >
            <FaPlus />
            Add Service
          </button>
        </div>

        <p className={`text-sm ${textSecondary}`}>
          Showing {filteredServices.length} of {services.length} services
        </p>
      </div>

      <div className={`${cardBg} border rounded-2xl overflow-hidden`}>
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <FaSpinner className="text-4xl text-[#c9a961] animate-spin" />
          </div>
        ) : filteredServices.length === 0 ? (
          <div className={`p-12 text-center ${textSecondary}`}>
            <FaTasks className="text-5xl mx-auto mb-4 opacity-30" />
            <p className="text-lg">No services found</p>
            <p className="text-sm mt-2">
              {services.length === 0
                ? 'Start by adding your first service'
                : 'Try adjusting your search or filters'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${isDark ? 'border-gray-700 bg-gray-700/50' : 'border-gray-200 bg-gray-50'}`}>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase ${textSecondary}`}>Service</th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase ${textSecondary}`}>Category</th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase ${textSecondary}`}>Price</th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase ${textSecondary}`}>Duration</th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase ${textSecondary}`}>Actions</th>
                </tr>
              </thead>
              <tbody className={`${isDark ? 'divide-gray-700' : 'divide-gray-200'} divide-y`}>
                {filteredServices.map((s) => (
                  <tr key={s.id} className={`${bgHover} transition-colors`}>
                    <td className="px-6 py-4">
                      <div>
                        <p className={`font-semibold ${textPrimary}`}>{String(s.name || '—')}</p>
                        <p className={`text-sm ${textSecondary} line-clamp-2`}>
                          {String(s.description || '')}
                        </p>
                      </div>
                    </td>
                    <td className={`px-6 py-4 text-sm ${textSecondary}`}>
                      {String(s.category || '—')}
                    </td>
                    <td className={`px-6 py-4 font-semibold ${textPrimary}`}>
                      ${typeof s.price === 'number' ? s.price.toFixed(2) : String(s.price || '0')}
                    </td>
                    <td className={`px-6 py-4 text-sm ${textSecondary}`}>
                      {typeof s.duration === 'number' ? `${s.duration} min` : String(s.duration || '—')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditService(s)}
                          className="p-2 rounded-lg bg-yellow-500 text-white hover:bg-yellow-600 transition-colors"
                          title="Edit"
                        >
                          <FaEdit className="text-sm" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedService(s);
                            setShowDeleteConfirm(true);
                          }}
                          className="p-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
                          title="Delete"
                        >
                          <FaTrash className="text-sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center min-h-screen py-6 sm:py-12 px-4 bg-black/60 backdrop-blur-md animate-fade-in overflow-y-auto"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className={`${cardBg} border rounded-2xl shadow-2xl w-full max-w-lg max-h-[min(90vh,calc(100vh-4rem))] overflow-y-auto animate-scale-in border-[#c9a961]/20 mx-auto my-auto`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between px-6 py-5 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <h3 className={`text-xl font-bold ${textPrimary}`}>Add Service</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700">
                <FaTimes className={textSecondary} />
              </button>
            </div>
            <form onSubmit={handleAddService} className="p-6 space-y-4">
              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} ${errors.name ? 'border-red-500' : ''}`}
                  placeholder="e.g. Hair Cut"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><FaExclamationCircle /> {errors.name}</p>}
              </div>
              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} ${errors.description ? 'border-red-500' : ''}`}
                  placeholder="Service description"
                />
                {errors.description && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><FaExclamationCircle /> {errors.description}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg ${inputBg} ${errors.price ? 'border-red-500' : ''}`}
                    placeholder="0.00"
                  />
                  {errors.price && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><FaExclamationCircle /> {errors.price}</p>}
                </div>
                <div>
                  <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Duration (min) *</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg ${inputBg} ${errors.duration ? 'border-red-500' : ''}`}
                    placeholder="60"
                  />
                  {errors.duration && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><FaExclamationCircle /> {errors.duration}</p>}
                </div>
              </div>
              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Category</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg}`}
                  placeholder="e.g. Hair, Nails"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-lg hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                  {isSubmitting ? 'Adding...' : 'Add Service'}
                </button>
                <button type="button" onClick={() => setShowAddModal(false)} className={`flex-1 px-6 py-3 rounded-lg font-bold ${bgHover}`}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center min-h-screen py-6 sm:py-12 px-4 bg-black/60 backdrop-blur-md animate-fade-in overflow-y-auto"
          onClick={() => setShowEditModal(false)}
        >
          <div
            className={`${cardBg} border rounded-2xl shadow-2xl w-full max-w-lg max-h-[min(90vh,calc(100vh-4rem))] overflow-y-auto animate-scale-in border-[#c9a961]/20 mx-auto my-auto`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between px-6 py-5 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <h3 className={`text-xl font-bold ${textPrimary}`}>Edit Service</h3>
              <button onClick={() => setShowEditModal(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700">
                <FaTimes className={textSecondary} />
              </button>
            </div>
            <form onSubmit={handleUpdateService} className="p-6 space-y-4">
              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} ${errors.name ? 'border-red-500' : ''}`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><FaExclamationCircle /> {errors.name}</p>}
              </div>
              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} ${errors.description ? 'border-red-500' : ''}`}
                />
                {errors.description && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><FaExclamationCircle /> {errors.description}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg ${inputBg} ${errors.price ? 'border-red-500' : ''}`}
                  />
                  {errors.price && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><FaExclamationCircle /> {errors.price}</p>}
                </div>
                <div>
                  <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Duration (min) *</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg ${inputBg} ${errors.duration ? 'border-red-500' : ''}`}
                  />
                  {errors.duration && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><FaExclamationCircle /> {errors.duration}</p>}
                </div>
              </div>
              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Category</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg}`}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-lg hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" onClick={() => setShowEditModal(false)} className={`flex-1 px-6 py-3 rounded-lg font-bold ${bgHover}`}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {showDeleteConfirm && selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center min-h-screen py-6 sm:py-12 px-4 bg-black/60 backdrop-blur-md animate-fade-in overflow-y-auto"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div
            className={`${cardBg} border rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-scale-in border-red-200/50 mx-auto my-auto`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center w-12 h-12 rounded-full bg-red-100 mx-auto mb-4">
              <FaExclamationCircle className="text-red-600 text-xl m-auto" />
            </div>
            <h3 className={`text-xl font-bold text-center mb-2 ${textPrimary}`}>Delete Service?</h3>
            <p className={`text-center mb-6 ${textSecondary}`}>
              Are you sure you want to delete &quot;{String(selectedService.name || 'this service')}&quot;? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDeleteService}
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 bg-red-500 text-white font-bold rounded-lg hover:bg-red-600 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? <FaSpinner className="animate-spin" /> : <FaTrash />}
                {isSubmitting ? 'Deleting...' : 'Delete'}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className={`flex-1 px-6 py-3 rounded-lg font-bold ${bgHover}`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
