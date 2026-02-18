// Admin Dashboard configuration and utilities
export const ADMIN_CONFIG = {
  // Status colors and icons
  statusConfig: {
    confirmed: {
      color: 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-300',
      bgHover: 'hover:bg-green-300',
    },
    pending: {
      color: 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 border border-yellow-300',
      bgHover: 'hover:bg-yellow-300',
    },
    completed: {
      color: 'bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 border border-blue-300',
      bgHover: 'hover:bg-blue-300',
    },
    cancelled: {
      color: 'bg-gradient-to-r from-red-100 to-red-200 text-red-800 border border-red-300',
      bgHover: 'hover:bg-red-300',
    },
    active: {
      color: 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-300',
      bgHover: 'hover:bg-green-300',
    },
    inactive: {
      color: 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 border border-gray-300',
      bgHover: 'hover:bg-gray-300',
    },
    suspended: {
      color: 'bg-gradient-to-r from-red-100 to-red-200 text-red-800 border border-red-300',
      bgHover: 'hover:bg-red-300',
    },
  },

  // Role colors
  roleColors: {
    admin: 'bg-gradient-to-r from-red-100 to-red-50 text-red-700',
    stylist: 'bg-gradient-to-r from-purple-100 to-purple-50 text-purple-700',
    cashier: 'bg-gradient-to-r from-blue-100 to-blue-50 text-blue-700',
    customer: 'bg-gradient-to-r from-gray-100 to-gray-50 text-gray-700',
  },

  // Quick action cards
  quickActions: [
    { label: 'Manage Users', icon: 'FaUsers', color: 'bg-gradient-to-br from-blue-500 to-blue-600' },
    { label: 'View Bookings', icon: 'FaCalendarAlt', color: 'bg-gradient-to-br from-green-500 to-green-600' },
    { label: 'View Reports', icon: 'FaChartLine', color: 'bg-gradient-to-br from-purple-500 to-purple-600' },
    { label: 'Manage Services', icon: 'FaTasks', color: 'bg-gradient-to-br from-orange-500 to-orange-600' },
  ],

  // Validation rules
  validation: {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    phone: /^\d{10,}$/,
    minNameLength: 2,
    maxNameLength: 50,
  },

  // Theme classes
  theme: {
    light: {
      cardBg: 'bg-white border-gray-200',
      textPrimary: 'text-gray-900',
      textSecondary: 'text-gray-600',
      inputBg: 'bg-white text-gray-900 border-gray-300',
    },
    dark: {
      cardBg: 'bg-gray-800 border-gray-700',
      textPrimary: 'text-gray-100',
      textSecondary: 'text-gray-400',
      inputBg: 'bg-gray-700 text-white border-gray-600',
    },
  },
};

// Utility functions
export const getStatusConfig = (status: string) => {
  return ADMIN_CONFIG.statusConfig[status as keyof typeof ADMIN_CONFIG.statusConfig] || ADMIN_CONFIG.statusConfig.pending;
};

export const getRoleConfig = (role: string) => {
  return ADMIN_CONFIG.roleColors[role as keyof typeof ADMIN_CONFIG.roleColors] || ADMIN_CONFIG.roleColors.customer;
};

export const validateEmail = (email: string): boolean => {
  return ADMIN_CONFIG.validation.email.test(email);
};

export const validatePhone = (phone: string): boolean => {
  return ADMIN_CONFIG.validation.phone.test(phone.replace(/\D/g, ''));
};

export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (date: string, time: string): string => {
  return `${formatDate(date)} at ${time}`;
};
