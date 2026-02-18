'use client';

import React, { useEffect, useState } from 'react';
import {
  FaUsers,
  FaSearch,
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaFilter,
  FaTimes,
  FaCheck,
  FaSpinner,
  FaChevronDown,
  FaPhone,
  FaEnvelope,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaExclamationCircle,
  FaStar,
  FaImage,
} from 'react-icons/fa';
import PageHeader from '@/components/shared/PageHeader';
import Image from 'next/image';
import { fetchUsers, UserDto } from '@/lib/api/users';
import { createUser, updateUser, deleteUser as deleteUserApi } from '@/lib/api/adminUsers';
import { uploadFile } from '@/lib/api/upload';
import { useNotification } from '@/lib/context/NotificationContext';
import { useTheme } from '@/lib/context/ThemeContext';
import { createPortal } from 'react-dom';

interface FormData {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  temporaryPassword: string;
  role: 'admin' | 'stylist' | 'cashier' | 'customer';
  status: 'active' | 'inactive' | 'suspended';
  photo?: string;
  specialties?: string[];
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  temporaryPassword?: string;
  role?: string;
  status?: string;
}

export default function UsersPage() {
  const { showSuccess, showError } = useNotification();
  const { theme } = useTheme();

  // States
  const [users, setUsers] = useState<UserDto[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'email' | 'date' | 'rating'>('name');

  // Modal States
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserDto | null>(null);

  // Form States
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    temporaryPassword: '',
    role: 'customer',
    status: 'active',
    photo: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);

  // Theme helpers
  const isDark = theme === 'dark';
  const cardBg = isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';
  const textPrimary = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-600';
  const inputBg = isDark ? 'bg-gray-700 text-white border-gray-600' : 'bg-white text-gray-900 border-gray-300';
  const bgHover = isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50';

  // Load Users
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        const data = await fetchUsers();
        setUsers(data);
        showSuccess('Users loaded successfully!');
      } catch (error) {
        showError('Failed to load users. Please try again.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, [showSuccess, showError]);

  // Filter and Sort
  useEffect(() => {
    let filtered = [...users];

    // Search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (u) =>
          u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.phone?.includes(searchQuery)
      );
    }

    // Role filter
    if (filterRole !== 'all') {
      filtered = filtered.filter((u) => (u.role || '').toLowerCase() === filterRole);
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter((u) => (u.status || '').toLowerCase() === filterStatus);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return (a.firstName + a.lastName).localeCompare(b.firstName + b.lastName);
        case 'email':
          return (a.email || '').localeCompare(b.email || '');
        case 'date':
          return (new Date(b.joinDate || 0).getTime() - new Date(a.joinDate || 0).getTime());
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        default:
          return 0;
      }
    });

    setFilteredUsers(filtered);
  }, [users, searchQuery, filterRole, filterStatus, sortBy]);

  // Validation
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required';
    } else if (!/^\d{10,}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateAddForm = (): boolean => {
    if (!validateForm()) return false;
    if (!formData.temporaryPassword || formData.temporaryPassword.length < 6) {
      setErrors((e) => ({ ...e, temporaryPassword: 'Temporary password must be at least 6 characters' }));
      return false;
    }
    return true;
  };

  // Handle Add User
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAddForm()) {
      showError('Please fix the errors in the form');
      return;
    }

    try {
      setIsSubmitting(true);
      const newUser = await createUser({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone || undefined,
        temporaryPassword: formData.temporaryPassword,
        role: formData.role,
        photo: formData.photo || undefined,
      });
      setUsers([...users, newUser]);
      setShowAddModal(false);
      resetForm();
      showSuccess(`User ${formData.firstName} ${formData.lastName} added! Welcome email sent with password setup link.`);
    } catch (err: unknown) {
      const msg =
        err &&
        typeof err === 'object' &&
        'response' in err &&
        err.response &&
        typeof err.response === 'object' &&
        'data' in err.response &&
        (err.response.data as { error?: string })?.error;
      showError(msg ? String(msg) : 'Failed to add user. Please try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Edit User
  const handleEditUser = (user: UserDto) => {
    setSelectedUser(user);
    setFormData({
      id: user.id,
      firstName: user.firstName || user.name?.split(' ')[0] || '',
      lastName: user.lastName || user.name?.split(' ')[1] || '',
      email: user.email,
      phone: user.phone || '',
      role: (user.role as any) || 'customer',
      status: (user.status as any) || 'active',
      photo: user.photo || '',
    });
    setShowEditModal(true);
  };

  // Handle Update User
  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !formData.id) return;

    try {
      setIsSubmitting(true);
      const updated = await updateUser(formData.id, {
        firstName: formData.firstName,
        photo: formData.photo || undefined,
        lastName: formData.lastName,
        phone: formData.phone,
        role: formData.role,
        status: formData.status,
      });
      setUsers(users.map((u) => (u.id === formData.id ? updated : u)));
      setShowEditModal(false);
      resetForm();
      showSuccess(`User ${formData.firstName} ${formData.lastName} updated successfully!`);
    } catch (err: unknown) {
      const msg =
        err &&
        typeof err === 'object' &&
        'response' in err &&
        err.response &&
        typeof err.response === 'object' &&
        (err.response.data as { error?: string })?.error;
      showError(msg ? String(msg) : 'Failed to update user. Please try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete User
  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    try {
      setIsSubmitting(true);
      await deleteUserApi(Number(selectedUser.id));
      setUsers(users.filter((u) => u.id !== selectedUser.id));
      setShowDeleteConfirm(false);
      setSelectedUser(null);
      showSuccess(`User ${selectedUser.firstName || selectedUser.name} deleted successfully!`);
    } catch (err: unknown) {
      const msg =
        err &&
        typeof err === 'object' &&
        'response' in err &&
        err.response &&
        typeof err.response === 'object' &&
        (err.response.data as { error?: string })?.error;
      showError(msg ? String(msg) : 'Failed to delete user. Please try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      temporaryPassword: '',
      role: 'customer',
      status: 'active',
      photo: '',
    });
    setErrors({});
  };

  const getPhotoUrl = (photo?: string) => {
    if (!photo) return null;
    if (photo.startsWith('http')) return photo;
    const base = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:1010/api').replace(/\/api\/?$/, '');
    return `${base}${photo.startsWith('/') ? photo : '/' + photo}`;
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showError('Please select an image file (JPG, PNG, etc.)');
      return;
    }
    try {
      setPhotoUploading(true);
      const url = await uploadFile(file, 'profiles');
      setFormData((prev) => ({ ...prev, photo: url }));
      showSuccess('Photo uploaded successfully');
    } catch (err) {
      showError('Failed to upload photo. Please try again.');
    } finally {
      setPhotoUploading(false);
      e.target.value = '';
    }
  };

  const getStatusColor = (status: string) => {
    const statusLower = status?.toLowerCase() || 'active';
    if (statusLower === 'active') {
      return 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-300';
    } else if (statusLower === 'inactive') {
      return 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 border border-gray-300';
    } else if (statusLower === 'suspended') {
      return 'bg-gradient-to-r from-red-100 to-red-200 text-red-800 border border-red-300';
    }
    return 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    const statusLower = status?.toLowerCase() || 'active';
    if (statusLower === 'active') return <FaCheckCircle className="mr-1" />;
    if (statusLower === 'suspended') return <FaTimesCircle className="mr-1" />;
    return <FaClock className="mr-1" />;
  };

  const getRoleColor = (role: string) => {
    switch ((role || 'customer').toLowerCase()) {
      case 'admin':
        return 'bg-gradient-to-r from-red-100 to-red-50 text-red-700';
      case 'stylist':
        return 'bg-gradient-to-r from-purple-100 to-purple-50 text-purple-700';
      case 'cashier':
        return 'bg-gradient-to-r from-blue-100 to-blue-50 text-blue-700';
      default:
        return 'bg-gradient-to-r from-gray-100 to-gray-50 text-gray-700';
    }
  };

  return (
    <div className={`space-y-6 animate-fade-in notranslate pb-10`} translate="no">
      {/* Header */}
      <PageHeader
        title="User Management"
        description="Manage users, stylists, cashiers, and customers"
      />

      {/* Controls */}
      <div className={`${cardBg} border rounded-2xl p-6 space-y-4`}>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h3 className={`text-lg font-bold ${textPrimary}`}>Users Directory</h3>
          <button
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white font-bold hover:shadow-lg transition-all duration-300 flex items-center gap-2 hover:-translate-y-1"
          >
            <FaPlus />
            Add New User
          </button>
        </div>

        {/* Search and Filters */}
        <div className="flex gap-4 flex-wrap">
          {/* Search */}
          <div className={`flex-1 min-w-[250px] flex items-center gap-2 px-4 py-3 rounded-xl border ${inputBg}`}>
            <FaSearch className={textSecondary} />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`${isDark ? 'bg-gray-700' : 'bg-white'} outline-none text-sm flex-1`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className={`p-1 rounded hover:${bgHover}`}
              >
                <FaTimes className={textSecondary} />
              </button>
            )}
          </div>

          {/* Role Filter */}
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className={`px-4 py-3 rounded-xl border ${inputBg} font-medium cursor-pointer`}
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="stylist">Stylist</option>
            <option value="cashier">Cashier</option>
            <option value="customer">Customer</option>
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={`px-4 py-3 rounded-xl border ${inputBg} font-medium cursor-pointer`}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className={`px-4 py-3 rounded-xl border ${inputBg} font-medium cursor-pointer`}
          >
            <option value="name">Sort by Name</option>
            <option value="email">Sort by Email</option>
            <option value="date">Sort by Join Date</option>
            <option value="rating">Sort by Rating</option>
          </select>
        </div>

        {/* Results Count */}
        <p className={`text-sm ${textSecondary}`}>
          Showing <span className="font-bold">{filteredUsers.length}</span> of <span className="font-bold">{users.length}</span> users
        </p>
      </div>

      {/* Users Table/Cards */}
      <div className={`${cardBg} border rounded-2xl overflow-hidden`}>
        {loading ? (
          <div className="flex justify-center items-center h-80">
            <FaSpinner className="animate-spin text-4xl text-[#8b5e3c]" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className={`p-12 text-center ${textSecondary}`}>
            {users.length === 0 ? (
              <>
                <FaUsers className="text-5xl mx-auto mb-4 opacity-30" />
                <p className="text-lg">No users found</p>
                <p className="text-sm mt-2">Start by adding your first user</p>
              </>
            ) : (
              <>
                <FaFilter className="text-5xl mx-auto mb-4 opacity-30" />
                <p className="text-lg">No users match your filters</p>
              </>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                <tr className={`border-b ${isDark ? 'border-gray-700 bg-gray-700/50' : 'border-gray-200 bg-gray-50'}`}>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary} w-16`}>
                    Photo
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    Name
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    Email
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    Role
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    Status
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    Joined
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className={`${isDark ? 'divide-gray-700' : 'divide-gray-200'} divide-y`}>
                {filteredUsers.map((user, idx) => (
                  <tr
                    key={user.id}
                    className={`transition-all duration-300 ${bgHover} animate-slide-in`}
                    style={{ animationDelay: `${idx * 30}ms` }}
                  >
                    <td className="px-6 py-4">
                      {user.photo ? (
                        <div className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-gray-200 dark:bg-gray-700">
                          <Image
                            src={getPhotoUrl(user.photo)!}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        </div>
                      ) : (
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${isDark ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-600'}`}>
                          {(user.firstName?.[0] || user.name?.[0] || user.email?.[0] || '?').toUpperCase()}
                        </div>
                      )}
                    </td>
                    <td className={`px-6 py-4 font-semibold ${textPrimary}`}>
                      {user.firstName && user.lastName
                        ? `${user.firstName} ${user.lastName}`.trim()
                        : (typeof user.name === 'string' ? user.name : user.email || '—')}
                    </td>
                    <td className={`px-6 py-4 ${textSecondary} text-sm`}>{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-lg text-xs font-bold ${getRoleColor(user.role || '')}`}>
                        {(user.role || 'customer').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center ${getStatusColor(String(user.status || 'active'))}`}>
                        {getStatusIcon(String(user.status || 'active'))}
                        {(String(user.status || 'active')).charAt(0).toUpperCase() + (String(user.status || 'active')).slice(1)}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-sm ${textSecondary}`}>
                      {user.joinDate && typeof user.joinDate === 'string'
                        ? new Date(user.joinDate).toLocaleDateString()
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          className="p-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors"
                          title="View Details"
                        >
                          <FaEye className="text-sm" />
                        </button>
                        <button
                          onClick={() => handleEditUser(user)}
                          className="p-2 rounded-lg bg-yellow-500 text-white hover:bg-yellow-600 transition-colors"
                          title="Edit"
                        >
                          <FaEdit className="text-sm" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedUser(user);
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

      {/* Add User Modal */}
      {showAddModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center pt-20 pb-8 px-4 sm:px-6 bg-black/60 backdrop-blur-md animate-fade-in overflow-y-auto"
            onClick={() => setShowAddModal(false)}
          >
            <div
              className={`${cardBg} border rounded-2xl shadow-2xl w-full max-w-lg max-h-[min(85vh,calc(100vh-6rem))] overflow-y-auto animate-scale-in border-[#c9a961]/20 flex flex-col my-auto`}
              onClick={(e) => e.stopPropagation()}
            >
            <div className={`flex items-center justify-between px-6 py-5 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'} bg-gradient-to-r from-[#8b5e3c]/10 to-[#c9a961]/10 rounded-t-2xl`}>
              <h3 className={`text-xl md:text-2xl font-bold ${textPrimary}`}>Add New User</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <FaTimes className={textSecondary} />
              </button>
            </div>
            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>First Name</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} transition-colors ${
                    errors.firstName ? 'border-red-500' : ''
                  }`}
                  placeholder="Enter first name"
                />
                {errors.firstName && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <FaExclamationCircle /> {errors.firstName}
                  </p>
                )}
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Last Name</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} transition-colors ${
                    errors.lastName ? 'border-red-500' : ''
                  }`}
                  placeholder="Enter last name"
                />
                {errors.lastName && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <FaExclamationCircle /> {errors.lastName}
                  </p>
                )}
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} transition-colors ${
                    errors.email ? 'border-red-500' : ''
                  }`}
                  placeholder="Enter email address"
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <FaExclamationCircle /> {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} transition-colors ${
                    errors.phone ? 'border-red-500' : ''
                  }`}
                  placeholder="Enter phone number"
                />
                {errors.phone && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <FaExclamationCircle /> {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Temporary Password</label>
                <input
                  type="password"
                  value={formData.temporaryPassword}
                  onChange={(e) => setFormData({ ...formData, temporaryPassword: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} transition-colors ${
                    errors.temporaryPassword ? 'border-red-500' : ''
                  }`}
                  placeholder="Min. 6 chars (welcome email sent with set-password link)"
                  minLength={6}
                />
                {errors.temporaryPassword && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <FaExclamationCircle /> {errors.temporaryPassword}
                  </p>
                )}
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} transition-colors cursor-pointer`}
                >
                  <option value="customer">Customer</option>
                  <option value="stylist">Stylist</option>
                  <option value="cashier">Cashier</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} transition-colors cursor-pointer`}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Photo</label>
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 bg-gray-200 dark:bg-gray-700">
                    {formData.photo ? (
                      <Image src={getPhotoUrl(formData.photo)!} alt="" fill className="object-cover" sizes="64px" />
                    ) : (
                      <div className={`w-full h-full flex items-center justify-center ${textSecondary}`}>
                        <FaImage className="text-2xl" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      disabled={photoUploading}
                      className="hidden"
                      id="add-user-photo"
                    />
                    <label
                      htmlFor="add-user-photo"
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border cursor-pointer transition-colors ${inputBg} hover:opacity-90 ${photoUploading ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      {photoUploading ? <FaSpinner className="animate-spin" /> : <FaImage />}
                      {photoUploading ? 'Uploading...' : 'Upload Photo'}
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-lg hover:shadow-lg transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <FaSpinner className="animate-spin" /> Adding...
                    </>
                  ) : (
                    <>
                      <FaCheck /> Add User
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className={`flex-1 px-6 py-3 rounded-lg font-bold transition-colors ${bgHover}`}
                >
                  Cancel
                </button>
              </div>
            </form>
            </div>
          </div>,
          document.body
        )}

      {/* Edit User Modal */}
      {showEditModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center pt-20 pb-8 px-4 sm:px-6 bg-black/60 backdrop-blur-md animate-fade-in overflow-y-auto"
            onClick={() => setShowEditModal(false)}
          >
            <div
              className={`${cardBg} border rounded-2xl shadow-2xl w-full max-w-lg max-h-[min(85vh,calc(100vh-6rem))] overflow-y-auto animate-scale-in border-[#c9a961]/20 my-auto`}
              onClick={(e) => e.stopPropagation()}
            >
            <div className={`flex items-center justify-between px-6 py-5 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'} bg-gradient-to-r from-[#8b5e3c]/10 to-[#c9a961]/10 rounded-t-2xl`}>
              <h3 className={`text-xl md:text-2xl font-bold ${textPrimary}`}>Edit User</h3>
              <button onClick={() => setShowEditModal(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <FaTimes className={textSecondary} />
              </button>
            </div>
            <form onSubmit={handleUpdateUser} className="p-6 space-y-4">
              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>First Name</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} transition-colors ${
                    errors.firstName ? 'border-red-500' : ''
                  }`}
                  placeholder="Enter first name"
                />
                {errors.firstName && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <FaExclamationCircle /> {errors.firstName}
                  </p>
                )}
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Last Name</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} transition-colors ${
                    errors.lastName ? 'border-red-500' : ''
                  }`}
                  placeholder="Enter last name"
                />
                {errors.lastName && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <FaExclamationCircle /> {errors.lastName}
                  </p>
                )}
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} transition-colors ${
                    errors.email ? 'border-red-500' : ''
                  }`}
                  placeholder="Enter email address"
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <FaExclamationCircle /> {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} transition-colors ${
                    errors.phone ? 'border-red-500' : ''
                  }`}
                  placeholder="Enter phone number"
                />
                {errors.phone && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <FaExclamationCircle /> {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} transition-colors cursor-pointer`}
                >
                  <option value="customer">Customer</option>
                  <option value="stylist">Stylist</option>
                  <option value="cashier">Cashier</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className={`w-full px-4 py-2 border rounded-lg ${inputBg} transition-colors cursor-pointer`}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              <div>
                <label className={`block text-sm font-semibold mb-2 ${textPrimary}`}>Photo</label>
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 bg-gray-200 dark:bg-gray-700">
                    {formData.photo ? (
                      <Image src={getPhotoUrl(formData.photo)!} alt="" fill className="object-cover" sizes="64px" />
                    ) : (
                      <div className={`w-full h-full flex items-center justify-center ${textSecondary}`}>
                        <FaImage className="text-2xl" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      disabled={photoUploading}
                      className="hidden"
                      id="edit-user-photo"
                    />
                    <label
                      htmlFor="edit-user-photo"
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border cursor-pointer transition-colors ${inputBg} hover:opacity-90 ${photoUploading ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      {photoUploading ? <FaSpinner className="animate-spin" /> : <FaImage />}
                      {photoUploading ? 'Uploading...' : formData.photo ? 'Change Photo' : 'Upload Photo'}
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-lg hover:shadow-lg transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <FaSpinner className="animate-spin" /> Updating...
                    </>
                  ) : (
                    <>
                      <FaCheck /> Update User
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className={`flex-1 px-6 py-3 rounded-lg font-bold transition-colors ${bgHover}`}
                >
                  Cancel
                </button>
              </div>
            </form>
            </div>
          </div>,
          document.body
        )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm &&
        selectedUser &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center pt-20 pb-8 px-4 sm:px-6 bg-black/60 backdrop-blur-md animate-fade-in overflow-y-auto"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <div
              className={`${cardBg} border rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-scale-in border-red-200/50 my-auto`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mx-auto mb-4">
                <FaExclamationCircle className="text-red-600 text-xl" />
              </div>
              <h3 className={`text-xl font-bold text-center mb-2 ${textPrimary}`}>Delete User?</h3>
              <p className={`text-center mb-6 ${textSecondary}`}>
                Are you sure you want to delete{' '}
                <span className="font-semibold">
                  {selectedUser.firstName && selectedUser.lastName
                    ? `${selectedUser.firstName} ${selectedUser.lastName}`.trim()
                    : (typeof selectedUser.name === 'string' ? selectedUser.name : selectedUser.email || 'this user')}
                </span>
                ? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleDeleteUser}
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-red-500 text-white font-bold rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <FaSpinner className="animate-spin" /> : <FaTrash />}
                  {isSubmitting ? 'Deleting...' : 'Delete'}
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className={`flex-1 px-6 py-3 rounded-lg font-bold transition-colors ${bgHover}`}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
